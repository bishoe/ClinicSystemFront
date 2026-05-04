export interface reservations{
    reservationID ?:number,
    customerID? :number,
    tableID ?:number,
    reservationDate?: string ,
    statusID ?:number, 
    name?:string,
    tableNumber: number;
    statusName:string;
    createdBy:number;
updatedBy:number;

}