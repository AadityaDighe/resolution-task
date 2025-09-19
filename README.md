# React + TypeScript + Vite

Created the full React + TypeScript project titled "Task-react-typescript — Full Project".

Full source files (LoginForm, StudentForm, StudentList, App, main, types, utils/crypto).

db.json for use with json-server.

npm install to install all dependencies

npx json-server --watch db.json --port 5000 (run json-server on port 5000)

In another terminal: npm run dev (starts Vite) 



# React + TypeScript Student Management App


### Login Form
- Email and password validation.
- Only registered users can log in.
- Admin and user roles supported.



------------------------------------------------------------------------------------------------------------



## Admin credentials

--- **Email:** admin@gmail.com
--- **Password:** admin@123


------------------------------------------------------------------------------------------------------------




### Student Registration Form
- Fields:
  - Full Name
  - Email
  - Phone Number
  - Date of Birth
  - Gender
  - Address
  - Course Enrolled
  - Password (encrypted before storing)



## Register Student

--- Fill in all required fields.

--- Password will be encrypted before saving to db.json




### CRUD Operations
- **Create:** Add new student (by Admin or user registration form).
- **Read:** View all registered students in a table.
- **Update:** Edit student details (email and phone are decrypted for editing).
- **Delete:** Remove a student from the database.

---

## Tech Stack

- **Frontend:** React + TypeScript
- **Styling:** Tailwind CSS (or your preferred styling)
- **State Management:** React Hooks (`useState`, `useEffect`, `useForm`)
- **Database:** `db.json` via `json-server`
- **Encryption:** AES encryption for sensitive fields (`crypto.ts`)
- **Notifications:** `react-toastify` for success/error messages



## Dependencies

--- react-hook-form for form handling

--- react-toastify for notifications

--- crypto-js for AES encryption

--- json-server for backend simulation

--- tailwindcss for styling