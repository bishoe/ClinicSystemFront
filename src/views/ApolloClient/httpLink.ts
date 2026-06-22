import { HttpLink } from "@apollo/client";

export const httpLink = new HttpLink({
  uri: "http://localhost:11787/graphql",
// uri: "/graphql",
  credentials: "include",  
});
