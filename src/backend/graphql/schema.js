export const typeDefs = `
  scalar JSON

  type DynamicResponse {
    service: String!
    items: [JSON!]!
    total: Int!
  }

  type Query {
    fetchServiceData(service: String!, filters: JSON): DynamicResponse!
  }
`;
