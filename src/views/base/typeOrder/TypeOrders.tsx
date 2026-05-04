 
 /* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from "react";
import { ApolloQueryResult, OperationVariables, useLazyQuery, useMutation, useQuery } from "@apollo/client";
 import 'bootstrap/dist/css/bootstrap.min.css';
import { ITypeOrder } from "./ItypeOrder";
import { ADD_Type_Order, GET_ALL_TYPE_ORDERS, GET_TYPE_ORDERS_BY_ID, UPDATED_TYPE_ORDER } from "./typeOrderQueries";

// import { useLazyQuery, useMutation } from "@apollo/client";
// import { useQuery } from "@chakra-ui/react";
// import { useState, useEffect } from "react";
// import { ITypeOrder } from "./ItypeOrder";
// import { GET_ALL_TYPE_ORDERS, GET_TYPE_ORDERS_BY_ID, ADD_Type_Order, UPDATED_TYPE_ORDER } from "./typeOrderQueries";

// const TypeOrders :React.FC<{itypeOrder?: ITypeOrder}> = ({itypeOrder})  =>{const [formState, setFormState] = useState<Partial<ITypeOrder>>(itypeOrder || {});


//  // const [formState,setFormState] = useState<Partial<ITypeOrder>>(itypeOrder || {});
//   // Queries and mutations

//   const {data:typeOrdersData, refetch:refreshtypeOrders} = useQuery(GET_ALL_TYPE_ORDERS);
//   const[typeOrderById] =useLazyQuery(GET_TYPE_ORDERS_BY_ID);
//   const[addTypeOrder]=useMutation(ADD_Type_Order);
//   const[updateTypeorders] = useMutation(UPDATED_TYPE_ORDER);

// useEffect(()=>{
//   if(itypeOrder){
//     setFormState(itypeOrder);
//   }
// },[itypeOrder]);
    

// const handelSubmit = async ()=>{
//   try {
//     if(formState.typeOrderID){
//       await updateTypeorders({
//         variables:{
//           typeOrderID:formState.typeOrderID,
//           typeName:formState.typeName
//         },

//       });

//     }else{
//       await addTypeOrder({
//         variables:{
//           typeOrderID:formState.typeOrderID,
//           typeName:formState.typeName
//         },
//       });
//     }
//     refreshtypeOrders();
//     setFormState({});
//   }catch(error){
//     console.error('Error saving typeOrders', error);
//   }
// };

// // select type_Order_byId
// const handelSelectById = async (typeOrderId : number) => {
//   const response = await typeOrderById({
//     variables:{typeOrderId }});
//     console.log(response)
// if(typeOrderId){
//   const response = await typeOrderById({ variables:{typeOrderId}});
   
//     setFormState(response.data.typeOrderID)
//   }else{
//     console.error("typeOrderID is missing ");
//   }
// }
   
// return (
// <div className="container mt-5">

//   <div className="card shadow p-4">
// <h2 className="text-center mb-4">
// {formState.typeOrderID ? 'Update type Order' : 'Add type Order'}
// </h2>
// <form>
//   <div className="mb-3">
//     <label htmlFor="typeOrderID" className="form-label">
//     typeOrderID
//     </label>
// <input 
// type="text"
//  id="typeName"
//  className="form-control" 
//  placeholder="Enter typeName  "
//  value={formState.typeName || ''}
//  onChange={(e) => setFormState({...formState,typeName:(e.target.value) })} />
 
//   </div>
//   <button
//  type="button"
//  className="btn btn-primary w-100"
//  onClick={handelSubmit}
//  >
//  {formState.typeOrderID ? 'Update typeOrder' : 'Add typeOrder'}
//           </button>
// </form>

// <h3 className="text-center mb-3">TypeOrders List</h3>
// <ul className="list-group">
// {typeOrdersData?.allTypeOrders.map((itypeOrder : ITypeOrder)=>(
//   <li key={itypeOrder.typeOrderID}               className="list-group-item d-flex justify-content-between align-items-center">
//     <span>
//       <strong>
//       typeOrder {itypeOrder.typeOrderID}
//       </strong> - {itypeOrder.typeName}
//     </span>
//     <div>
//                 <button
//                   type="button"
//                   className="btn btn-sm btn-info me-2"
//                   onClick={() => handelSelectById(itypeOrder.typeOrderID)}
//                 >
//                   Select  by ID
//                 </button>
//                 <button
//                   type="button"
//                   className="btn btn-sm btn-success"
//                   onClick={() => setFormState(itypeOrder)}
//                 >
//                   Update
//                 </button>
//               </div>


//   </li>
// ) 
// )
// }
// </ul>
//   </div>
// </div>

// );
// };

// export default TypeOrders;
const TypeOrders: React.FC<{ itypeOrder?: ITypeOrder }> = ({ itypeOrder }) => {
  const [formState, setFormState] = useState<Partial<ITypeOrder>>({
    typeOrderID: undefined,
    typeName: "",
  });

  const { data: typeOrdersData, refetch: refreshTypeOrders } = useQuery(GET_ALL_TYPE_ORDERS);
  const [typeOrderById] = useLazyQuery(GET_TYPE_ORDERS_BY_ID);
  const [addTypeOrder] = useMutation(ADD_Type_Order);
  const [updateTypeOrders] = useMutation(UPDATED_TYPE_ORDER);

  useEffect(() => {
    if (itypeOrder) {
      setFormState(itypeOrder);
    }
  }, [itypeOrder]);

  const handelSubmit = async () => {
    try {
      if (formState.typeOrderID) {
        await updateTypeOrders({
          variables: {
            typeOrderId: formState.typeOrderID,
            typeName: formState.typeName,
          },
        });
      } else {
        await addTypeOrder({
          variables: {
            typeOrderID: formState.typeOrderID,
            typeName: formState.typeName,
          },
        });
      }
      refreshTypeOrders();
      setFormState({ typeOrderID: undefined, typeName: "" });
    } catch (error) {
      console.error("Error saving type orders:", error);
    }
  };

  const handelSelectById = async (typeOrderId: number) => {
    if (!typeOrderId) {
      console.error("typeOrderID is missing");
      return;
    }

    try {
      const response = await typeOrderById({ variables: { typeOrderId } });
      if (response.data?.typeOrderById) {
        setFormState(response.data.typeOrderById);
      } else {
        console.error("No data returned for the given typeOrderId");
      }
    } catch (error) {
      console.error("Error fetching type order by ID:", error);
    }
  };

  return (
    <div className="container mt-5">
      <div className="card shadow p-4">
        <h2 className="text-center mb-4">
          {formState.typeOrderID ? "Update Type Order" : "Add Type Order"}
        </h2>
        <form>
          <div className="mb-3">
            <label htmlFor="typeOrderID" className="form-label">
              Type Name
            </label>
            <input
              type="text"
              id="typeName"
              className="form-control"
              placeholder="Enter typeName"
              value={formState.typeName || ""}
              onChange={(e) =>
                setFormState({ ...formState, typeName: e.target.value })
              }
            />
          </div>
          <button
            type="button"
            className="btn btn-primary w-100"
            onClick={handelSubmit}
          >
            {formState.typeOrderID ? "Update Type Order" : "Add Type Order"}
          </button>
        </form>

        <h3 className="text-center mb-3">Type Orders List</h3>
        <ul className="list-group">
          {typeOrdersData?.allTypeOrders.map((itypeOrder: ITypeOrder) => (
            <li
              key={itypeOrder.typeOrderID}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <span>
                <strong>Type Order {itypeOrder.typeOrderID}</strong>  
                {itypeOrder.typeName}
              </span>
              <div>
                <button
                  type="button"
                  className="btn btn-sm btn-info me-2"
                  onClick={() => handelSelectById(itypeOrder.typeOrderID)}
                >
                  Select by ID
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  onClick={() => setFormState(itypeOrder)}
                >
                  Update
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TypeOrders;
