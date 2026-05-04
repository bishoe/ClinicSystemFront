import { gql } from "@apollo/client";
// Query to get all tables
export const GET_ALL_TYPE_ORDERS = gql`
    query{
    allTypeOrders{
    typeName
typeOrderID
    }
    }
`;
// Query to get a   by id
export const GET_TYPE_ORDERS_BY_ID= gql`
query typeOrderById($typeOrderId: Int!){
typeOrderById(typeOrderId: $typeOrderId){
  typeOrderID
    typeName
}
}    
`;

// Mutation Add 
export const ADD_Type_Order= gql`
 mutation addTypeOrder(
 $typeName :String!
 
 ){
 addTypeOrder(
 typeName :$typeName
  ){
typeName

}
 }   
`;
// Mutation to update an existing 
export const UPDATED_TYPE_ORDER = gql`
 mutation updateTypeOrder($typeOrderId: Int!, $typeName: String!)  {
 updateTypeOrder(typeOrderId:$typeOrderId,typeName:$typeName){
 typeOrderID
 typeName
 
 }
 } 
`;
