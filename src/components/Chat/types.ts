// types.ts
export interface Chat {
  id: number;
  name: string;
  last_message?: string;
  participants?: string[];
}
