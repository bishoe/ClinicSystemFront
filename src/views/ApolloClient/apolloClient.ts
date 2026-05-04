 

// export default client;
import { ApolloClient, InMemoryCache, from } from "@apollo/client";
import { httpLink } from "./httpLink";
import { authLink } from "./authLink";
import { errorLink } from "./errorLink";

export const client = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
export default client;
