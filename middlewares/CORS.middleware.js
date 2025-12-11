const cors = require('cors');
const allowedOrigins = process.env.ALLOWED_ORIGINS;

const corsOptions = {
    origin : function ( origin , callback ){
        if(!origin) return callback ( null , true );
        if(allowedOrigins.includes(origin)){
            return callback ( null , true );
        }
        else{
            return callback (new Error('CORS policy , origin not allowed'));
        }
    },
    Credentials: true,
    methods : ['GET' , 'POST' , 'PUT' , 'DELETE' , 'PATCH'],
    alloweHeaders : ['Content-Type' , 'Authorization']
}
module.exports = cors(corsOptions)