import {useEffect,useState} from "react";

export function AnimatedNumber({value,suffix="",prefix="",duration=720}:{value:number;suffix?:string;prefix?:string;duration?:number}){
  const [display,setDisplay]=useState(0);
  useEffect(()=>{
    if(!Number.isFinite(value)){setDisplay(0);return;}
    const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
    if(reduce){setDisplay(value);return;}
    setDisplay(0);
    const started=performance.now();
    const timer=setInterval(()=>{
      const progress=Math.min(1,(performance.now()-started)/duration);
      const eased=1-Math.pow(1-progress,3);
      setDisplay(Math.round(value*eased));
      if(progress>=1)clearInterval(timer);
    },16);
    return()=>clearInterval(timer);
  },[value,duration]);
  return <>{prefix}{display.toLocaleString()}{suffix}</>;
}
