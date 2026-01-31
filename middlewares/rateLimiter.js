const requests={};

const rateLimiter=(req,res,next)=>{
    const ip=req.ip;
    const currentTime=Date.now();
    if(!requests[ip]){
        requests[ip]=[];
    }

    requests[ip]=requests[ip].filter(timestamp=>currentTime-timestamp<60000);
    if(requests[ip].length>=3){
        return res.status(429).json({error:'Too many requests. Please try again later.'});
    }
    requests[ip].push(currentTime);
    next();
};
module.exports=rateLimiter;
