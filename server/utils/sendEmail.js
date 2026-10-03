// sendEmail.js, used from prof example repo

import "dotenv/config";
import { createTransport } from "nodemailer";


export function sendEmail(email, subject, body) {
    const transport = createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: subject,
        text: body
    };

    transport.sendMail(mailOptions, function (err, result){
        if (err) {
            console.log("Error in sending email"); 
        } else {
            console.log("Email was sent");
        }
    });
}