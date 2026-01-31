const fs=require('fs');

const logger=(req,res,next)=>{
    const logEntry=`${new Date().toISOString()} - ${req.method} ${req.url}\n`;
    fs.appendFile('server.log',logEntry,(err)=>{
        if(err){
            console.error('Failed to write to log file:',err);
        }
    });
    next();
};
module.exports=logger;
