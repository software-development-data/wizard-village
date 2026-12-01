// Seconds, independent of the display refresh rate. Key poses are interpolated at render time.
export const ANIMATION_TIMING = Object.freeze({
 punch: Object.freeze({ duration:.32, impact:.13, keys:[0,.035,.075,.105,.13,.17,.24,.32] }),
 idle: Object.freeze({ duration:2.1 }),
 landing: Object.freeze({ duration:.16 }),
 hit: Object.freeze({ duration:.2 })
});
export function timedFrame(times,seconds){
 if(seconds<=times[0])return 0;
 for(let i=1;i<times.length;i++)if(seconds<times[i])return i-1+(seconds-times[i-1])/(times[i]-times[i-1]);
 return times.length-1;
}
