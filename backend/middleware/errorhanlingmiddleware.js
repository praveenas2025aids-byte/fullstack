

const errormiddleware =(err , req, res, next) =>{
    const statuscode = err.statusCode || 500 ;
    res.statuscode.json({
        success : fales,
        message : err.message || "Internal server error"
    })
    }
module.exports = errormiddleware