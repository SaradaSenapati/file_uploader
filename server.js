import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import path from 'path';

dotenv.config();
const app = express();





cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

//Database connection
mongoose.connect (process.env.MONGO_URI,{dbName:"NodeJs"})
.then(() =>{
    console.log("Connected to database successfully");
})
.catch((err) => {
    console.error("Error connecting to database:", err);
});

//rendering ejs files
app.get("/", (req, res) => {
    res.render("index.ejs", { Url: null });
});

//setting up storage engine
const storage = multer.diskStorage({
   // destination: "./public/uploads",
    
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + path.extname(file.originalname);
      cb(null, file.fieldname +"-" + uniqueSuffix)
    }
  })
  
  const upload = multer({ storage: storage })


//

const imageSchema = new mongoose.Schema({
    filename:String,
    public_id:String,
    imgUrl:String

});
const File = mongoose.model("Image", imageSchema);


//Multer setup for file uploads
app.post('/upload', upload.single('file'), async (req, res) =>{
    const file =req.file.path;

    const cloudinaryRes = await cloudinary.uploader.upload(file, {
        folder:"NodeJs_images",
    });

    //saving file info to database
    const db = await File.create({
        filename:file.originalname,
        public_id:cloudinaryRes.public_id,
        imgUrl:cloudinaryRes.secure_url
    })
    res.render("index.ejs", { Url: cloudinaryRes.secure_url });
    //res.json({message:"file uploaded",cloudinaryRes})

  });



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`File uploader server running on http://localhost:${PORT}`);
})