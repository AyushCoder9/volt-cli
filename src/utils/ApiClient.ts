import axios, { AxiosInstance, AxiosResponse } from "axios";
export interface GitHubUser {
  login: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  location: string | null;
  blog: string | null;
  company: string | null;
  created_at: string;
  avatar_url: string;
  html_url: string;
  public_gists: number;
  hireable: boolean | null;
  twitter_username: string | null;
}
export interface WeatherData {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    temp_min: number;
    temp_max: number;
  };
  weather: Array<{ main: string; description: string; icon: string }>;
  wind: { speed: number; deg: number };
  visibility: number;
  clouds: { all: number };
}
export interface Quote {
  _id: string;
  content: string;
  author: string;
  tags: string[];
  length: number;
}
export interface Joke {
  id: number;
  type: string;
  setup?: string;
  delivery?: string;
  joke?: string;
  category: string;
}
export class ApiClient {
  private static instance: ApiClient;
  private http: AxiosInstance;
  private constructor() {
    this.http = axios.create({
      timeout: 10000,
      headers: {
        "User-Agent": "VOLT-CLI/1.0.0",
        Accept: "application/json",
      },
    });
  }
  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }
  async getGitHubUser(username: string): Promise<GitHubUser> {
    const response: AxiosResponse<GitHubUser> = await this.http.get(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );
    return response.data;
  }
  async getGitHubRepos(username: string): Promise<Array<{ name: string; stargazers_count: number; language: string; description: string }>> {
    const response = await this.http.get(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=stars&per_page=5`
    );
    return response.data;
  }
  async getWeather(city: string): Promise<WeatherData> {
    const response: AxiosResponse<any> = await this.http.get(
      `https://wttr.in/${encodeURIComponent(city)}?format=j1`
    );
    const d = response.data;
    const current = d.current_condition[0];
    const area = d.nearest_area[0];
    return {
      name: area.areaName[0].value,
      sys: {
        country: area.country[0].value,
        sunrise: 0,
        sunset: 0,
      },
      main: {
        temp: parseFloat(current.temp_C),
        feels_like: parseFloat(current.FeelsLikeC),
        humidity: parseFloat(current.humidity),
        pressure: parseFloat(current.pressure),
        temp_min: parseFloat(current.temp_C),
        temp_max: parseFloat(current.temp_C),
      },
      weather: [
        {
          main: current.weatherDesc[0].value,
          description: current.weatherDesc[0].value,
          icon: "",
        },
      ],
      wind: {
        speed: parseFloat(current.windspeedKmph),
        deg: parseFloat(current.winddirDegree),
      },
      visibility: parseFloat(current.visibility),
      clouds: { all: parseFloat(current.cloudcover) },
    };
  }
  async getQuote(tag?: string): Promise<Quote> {
    const url = tag
      ? `https://api.quotable.io/quotes/random?tags=${encodeURIComponent(tag)}`
      : `https://api.quotable.io/quotes/random`;
    const response: AxiosResponse<Quote[]> = await this.http.get(url);
    return response.data[0];
  }
  async getJoke(category = "Any"): Promise<Joke> {
    const validCategories = ["Any", "Misc", "Programming", "Dark", "Pun", "Spooky", "Christmas"];
    const cat = validCategories.includes(category) ? category : "Any";
    const response: AxiosResponse<any> = await this.http.get(
      `https://v2.jokeapi.dev/joke/${cat}?blacklistFlags=nsfw,racist,sexist`
    );
    return response.data;
  }
}
