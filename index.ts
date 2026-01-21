import { createClient } from "redis";
// só pra ver os ms
import { performance } from "perf_hooks";

const redis = createClient({
  url: "redis://localhost:6379",
});

await redis.connect();

const API_URL = "https://jsonplaceholder.typicode.com/users/1";

async function getUser() {
  const cacheKey = "user:1";

  const start = performance.now();

  //tenta cache
  const cached = await redis.get(cacheKey);

  if (cached) {
    const end = performance.now();
    console.log(`Redis: ${(end - start).toFixed(2)} ms`);
    return JSON.parse(cached);
  }

  //busca API em falta de cache
  const response = await fetch(API_URL);
  const data = await response.json();

  await redis.set(cacheKey, JSON.stringify(data), {
    EX: 60,
  });

  const end = performance.now();
  console.log(`API externa: ${(end - start).toFixed(2)} ms`);

  return data;
}

//executa duas vezes pra ver a diferença
await getUser();
await getUser();

await redis.quit();
