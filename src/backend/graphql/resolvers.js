export const resolvers = {
  JSON: JSONScalar,
  Query: {
    fetchServiceData: async (_parent, { service, filters }) => {
      // Здесь позже будет вызов нужного внешнего API с передачей filters
      return {
        service,
        items: [],
        total: 0,
      };
    },
  },
};
