export async function embedText(text: string): Promise<number[]> {
  return Array.from({ length: 8 }, (_, index) => (index + 1) / 10);
}
