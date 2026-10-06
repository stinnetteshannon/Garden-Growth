// sendEmail.js, used from prof example repo

// load .env file
import "dotenv/config";
// node mailer 
import { createTransport } from "nodemailer";


export function sendEmail(email, subject, body) {

// create a transporter object using SMTP
    const transport = createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        requireTLS: true,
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

    // sends the email
    transport.sendMail(mailOptions, function (err, result){
        if (err) {
            console.log("Error in sending email", err); 
        } else {
            console.log("Email was sent");
        }
    });
}