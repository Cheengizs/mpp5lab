import http from "node:http";
import { createSchema, createYoga } from "graphql-yoga";
import { GraphQLError } from "graphql";
import { typeDefs } from "./graphql/schema.js";
import { resolvers } from "./graphql/resolvers.js";

const config = {
  port: Number(process.env.PORT) || 4000,
  graphqlEndpoint: "/graphql",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  requestTimeoutMs: 5000,
  services: {
    firstApi: {
      baseUrl: "https://api.example.com/v1",
      apiKey: process.env.FIRST_API_KEY || "",
    },
    secondApi: {
      baseUrl: "https://api.example.com/v2",
      apiKey: process.env.SECOND_API_KEY || "",
    },
    thirdApi: {
      baseUrl: "https://api.example.com/v3",
      apiKey: process.env.THIRD_API_KEY || "",
    },
  },
};

async function fetchExternalJson(baseUrl, filters = {}, headers = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const queryString = params.toString();
  const url = queryString ? `${baseUrl}?${queryString}` : baseUrl;

  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(config.requestTimeoutMs),
  });

  if (!response.ok) {
    throw new GraphQLError(
      `Внешний сервис ответил с ошибкой: ${response.status}`,
    );
  }

  return response.json();
}

const apiMethods = {
  firstApi: async (filters) => {
    const { baseUrl, apiKey } = config.services.firstApi;
    const data = await fetchExternalJson(baseUrl, filters, {
      Authorization: apiKey ? `Bearer ${apiKey}` : "",
    });
    return Array.isArray(data) ? data : [data];
  },

  secondApi: async (filters) => {
    const { baseUrl } = config.services.secondApi;
    const data = await fetchExternalJson(baseUrl, filters);
    return Array.isArray(data) ? data : [data];
  },

  thirdApi: async (filters) => {
    const { baseUrl } = config.services.thirdApi;
    const data = await fetchExternalJson(baseUrl, filters);
    return Array.isArray(data) ? data : [data];
  },
};

const schema = createSchema({ typeDefs, resolvers });

const yoga = createYoga({
  schema,
  graphqlEndpoint: config.graphqlEndpoint,
  cors: { origin: config.corsOrigin },
  context: { apiMethods, config },
});

const server = http.createServer(yoga);

server.listen(config.port, () => {
  console.log(
    `Сервер запущен: http://localhost:${config.port}${config.graphqlEndpoint}`,
  );
});
