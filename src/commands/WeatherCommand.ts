import { Command } from "commander";
import chalk from "chalk";
import { BaseCommand, CommandMeta } from "./BaseCommand";
import { Logger } from "../utils/Logger";
import { Validator } from "../utils/Validator";
import { ApiClient } from "../utils/ApiClient";
interface WeatherOptions {
  unit?: string;
}
export class WeatherCommand extends BaseCommand {
  readonly meta: CommandMeta = {
    name: "weather",
    description: "Get real-time weather for any city in the world",
    usage: "volt weather <city> [options]",
    examples: [
      "volt weather London",
      `volt weather "New York" --unit f`,
      "volt weather Tokyo",
      "volt weather Mumbai",
    ],
  };
  private api: ApiClient;
  constructor(program: Command) {
    super(program);
    this.api = ApiClient.getInstance();
  }
  private getWeatherEmoji(description: string): string {
    const desc = description.toLowerCase();
    if (desc.includes("thunder")) {
      return "⛈️";
    }
    if (desc.includes("drizzle") || desc.includes("rain")) {
      return "🌧️";
    }
    if (desc.includes("snow")) {
      return "❄️";
    }
    if (
      desc.includes("mist") ||
      desc.includes("fog") ||
      desc.includes("haze")
    ) {
      return "🌫️";
    }
    if (desc.includes("cloud")) {
      return "☁️";
    }
    if (desc.includes("clear") || desc.includes("sunny")) {
      return "☀️";
    }
    if (desc.includes("wind")) {
      return "💨";
    }
    if (desc.includes("overcast")) {
      return "🌥️";
    }
    if (desc.includes("partly")) {
      return "⛅";
    }
    return "🌤️";
  }
  private getWindDirection(degrees: number): string {
    const directions = [
      "N",
      "NNE",
      "NE",
      "ENE",
      "E",
      "ESE",
      "SE",
      "SSE",
      "S",
      "SSW",
      "SW",
      "WSW",
      "W",
      "WNW",
      "NW",
      "NNW",
    ];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }
  private celsiusToFahrenheit(celsius: number): number {
    const fahrenheit = (celsius * 9) / 5 + 32;
    return Math.round(fahrenheit);
  }
  private getTemperatureBarColor(tempCelsius: number, bar: string): string {
    if (tempCelsius < 0) {
      return chalk.blue(bar);
    }
    if (tempCelsius < 15) {
      return chalk.cyan(bar);
    }
    if (tempCelsius < 25) {
      return chalk.green(bar);
    }
    if (tempCelsius < 35) {
      return chalk.yellow(bar);
    }
    return chalk.red(bar);
  }
  private buildTemperatureBar(tempCelsius: number): string {
    const barWidth = Math.min(Math.max(Math.round(tempCelsius / 4), 1), 25);
    const bar = "█".repeat(barWidth);
    return this.getTemperatureBarColor(tempCelsius, bar);
  }
  register(): void {
    this.program
      .command("weather <city>")
      .description(chalk.yellow(this.meta.description))
      .option(
        "-u, --unit <unit>",
        "Temperature unit: c (Celsius) or f (Fahrenheit)",
        "c",
      )
      .action((city: string, options: WeatherOptions) => {
        this.safeExecute(async () => {
          Validator.isValidCityName(city);
          const useFahrenheit = options.unit?.toLowerCase() === "f";
          const unitSymbol = useFahrenheit ? "°F" : "°C";
          console.log(chalk.dim(`\n  Fetching weather for "${city}"...`));
          const weather = await this.api.getWeather(city);
          const emoji = this.getWeatherEmoji(weather.weather[0].description);
          const tempCelsius = weather.main.temp;
          const feelsLikeCelsius = weather.main.feels_like;
          let displayTemp: number;
          let displayFeelsLike: number;
          if (useFahrenheit) {
            displayTemp = this.celsiusToFahrenheit(tempCelsius);
            displayFeelsLike = this.celsiusToFahrenheit(feelsLikeCelsius);
          } else {
            displayTemp = Math.round(tempCelsius);
            displayFeelsLike = Math.round(feelsLikeCelsius);
          }
          Logger.title(
            `${emoji} Weather — ${weather.name}, ${weather.sys.country}`,
          );
          Logger.label("Condition:", weather.weather[0].description);
          Logger.label("Temperature:", `${displayTemp}${unitSymbol}`);
          Logger.label("Feels like:", `${displayFeelsLike}${unitSymbol}`);
          Logger.divider();
          Logger.label("Humidity:", `${weather.main.humidity}%`);
          Logger.label("Pressure:", `${weather.main.pressure} hPa`);
          Logger.label("Visibility:", `${weather.visibility} km`);
          Logger.label("Cloud Cover:", `${weather.clouds.all}%`);
          Logger.divider();
          const windDirection = this.getWindDirection(weather.wind.deg);
          Logger.label(
            "Wind:",
            `${weather.wind.speed} km/h — ${windDirection}`,
          );
          Logger.blank();
          const coloredBar = this.buildTemperatureBar(tempCelsius);
          console.log(
            `  ${chalk.dim("Temp:")} ${coloredBar} ${chalk.bold(`${displayTemp}${unitSymbol}`)}`,
          );
          Logger.blank();
          Logger.success("Weather data fetched via wttr.in API.");
          Logger.blank();
        });
      });
  }
}
