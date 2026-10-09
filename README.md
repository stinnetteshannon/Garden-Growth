# fall26-stinnetteshannon

1. Project Information and Description
   Project Title: Garden Growth
   Student Name: Shannon Stinnette
   Course: CS 418, fall  2026
   Milestone: 1
   Description:
     Garden Growth is a proposed mental health software design to help users track, set, and achieve goals.
   Milestone 1 includes registration, duplicate-email prevention, password hashing, email verification, login, two factor authentication, protected dashboard, and a logout function. Project specific features will be developed in later milestones.

2. Technologies Used
   - React and Vite
   - React Router
   - Express.js
   - Node.js
   - MySQL
   - nodemailer
   - bcrypt
   - express-session
   - cors
   - dotenv
  
3. Installation, Database, and Environment Setup
   Cloned the repository through github desktop, cloning button, used the given issues repo

   frontend dependencies are in client, "cd client", and then "npm install"

   backend dependencies are in server, "cd server", and then "npm install"

    the database uses MySQl and the name is garden_growth, it contains two tables: users and email_otp

   The users table had id, first_nam and last_name, email, email_verified, verification_token and verification_expires_at, twofa_taken and twofa_expires_at, and created_at. the purpose of this table is to hold the user's info in order to view, authenticate and verify

   the emailotp table only has email, otp, and expires_at

   the .env variables are
   PORT= DB_HOST= DB_USER= DB_PASSWORD= DB_NAME= EMAIL_USER= EMAIL_PASSWORD= SESSION_SECRET= CLIENT_URL=

 4.  Authentication workflow
first the user registers, they submit their first and last name, email address, password, and password confirmation

it checks for duplicate email registers, it hashes the password the user input with bcrypt, it sends an email verification for users to verify their email (expires in 5 min).

then the user can login after their email is verified, it goes through the same error validation and requires a 2FA. 

After the user is authenticated they can access the protected dashboard, which has an authenticated session

once the user logs out the session is destroyed preventing the user to access the dashboard

5. API Endpoints

methods: 

GET /user/users gets user info 

GET /user/userProfile checks session and returns user's info if authenticated

POST /user/users registers new user, validaes errors, hashes

POST /user/verify-email, this verifies the user's email address with a generated otp

POST /user/resend-verification, this sends another email to the user with a new OTP

POST /user/login, this verifies the user's login info and if it is correct starts the 2FA

POST /user/verify-2fa, this verifies the login 2FA otp 

POST /user/resend-2fa, this resends an email to user with new otp

POST /user/logout, this destroys the authenticated session

6. Known issues and references

no issues known accept that CSS is not completed

References: 
https://github.com/odu-cs418-webprogramming/public-fall26, professor's repo

https://github.com/jawwad9/Blogging-App-React.js/tree/main

https://github.com/edwinaquino/Vite-React-With-Login-Authentication-Backend-
API/blob/main/src/views/Login.jsx

https://github.com/resend/react-email


 




   
   
   
   
