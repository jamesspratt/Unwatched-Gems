
export interface WatchProvider {
  name: string;
  url: string;
}

export interface MovieRecommendation {
  title: string;
  year: string;
  averageRating: string;
  synopsis: string;
  watchLinks: WatchProvider[];
  letterboxdUrl: string;
  posterUrl: string;
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface AnalysisResult {
  movies: MovieRecommendation[];
  sources: GroundingSource[];
}
