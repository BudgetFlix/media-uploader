export type JobStatus = "DONE" | "ERROR" | "PROCESS";

export interface JobDto {
  id: string;
  movieId: number | null;
  status: JobStatus;
  errorMsg: string | null;
  progressWebSocketUrl: string | null;
}
