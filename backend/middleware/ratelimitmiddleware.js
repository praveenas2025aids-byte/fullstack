const ratelimit = require("express-rate-limit");
const limiter = ratelimit({
    windowMs : 1*60*1000,
    limit : 5,
    message:{
        sucess:false,
        message:"Too many requests try after some time"
    },
    standardHeaders:"draft-8",
    legacyHeaders:false
})
module.exports = limiter;