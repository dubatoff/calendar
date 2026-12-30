import {order} from './pen-order.mjs'
self.onmessage=({data:{id,ink,w,h,paths}})=>{
 const {indices,times}=order(ink,w,h,paths)
 self.postMessage({id,indices,times},[indices.buffer,times.buffer])
}
