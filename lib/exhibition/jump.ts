export type JumpState={height:number;velocity:number;count:number;flip:number};
export const MAX_JUMPS=3;
export const grounded=(height=0):JumpState=>({height,velocity:0,count:0,flip:0});
export function requestJump(state:JumpState):JumpState{
 if(state.count>=MAX_JUMPS)return state;
 return {...state,velocity:[6.4,7.2,8][state.count],count:state.count+1,flip:state.count>0?.001:0};
}
/** Heights are world-space feet positions, so benches can be landing surfaces too. */
export function advanceJump(state:JumpState,dt:number,surfaceHeight=0):JumpState{
 if(!state.count&&state.height<=surfaceHeight&&state.velocity<=0)return grounded(surfaceHeight);
 const velocity=state.velocity-16*dt,height=state.height+velocity*dt;
 if(height<=surfaceHeight&&velocity<=0)return grounded(surfaceHeight);
 return {...state,height,velocity,flip:state.flip?Math.min(1,state.flip+dt/.44):0};
}
