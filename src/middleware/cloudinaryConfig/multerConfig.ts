import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "./cloudinaryConfig.js";
import multer from "multer";


const storage=new CloudinaryStorage({
    cloudinary:cloudinary,
    params:async (req,file)=>{
         // get actual mime type extension
    let ext = file.mimetype.split("/")[1]; // image/jpeg e.g., 'jpeg' or 'png'
    if (ext === "pjpeg") ext = "jpeg"; // handle progressive jpeg
        return{
            folder:"amg_motog_uploads",
            allowed_formats:['jpg','png','jpeg'],
            transformation:[{width:1000,height:1000,crop:'limit'}],
            public_id:`file_${Date.now()}`,
            format: ext
        }
    }
})


const upload=multer({
    storage:storage,
    limits:{fileSize:5*1024*1024}
})

export default upload;