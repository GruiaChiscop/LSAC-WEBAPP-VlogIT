import {
    Container,
TextField,
Button,
Alert,
Typography,
Stack
} from "@mui/material";
import { useState } from "react";
export default function Register() {
    const [name, setName]=useState("");
    const [surname, setSurname]=useState("");
    const [username, setUsername]=useState("");
    const [email, setEmail]=useState("");
    const [password, setPassword]=useState("");
    const [password2, setPassword2]=useState("");
    const passwordValid=
    password.length>=8 &&
    /[A-Z]/.test(password)&&
    /[0-9]/.test(password);
    const passwordMatch=password===password2;
    const mailValid=email.includes("@")&&email.includes(".");
    const [agreed, setAgreed]=useState(false);
    return (
<Container>
    <Stack>
<Typography variant="h1">
    Crează un cont
</Typography>
<Typography>
    Pentru a putea posta, trebuie să îți creezi mai întâi un cont. Completează detaliile necesare și apasă butonul de creare.
</Typography>
<TextField label="Nume de utilizator" value={username} onChange={e=>setUsername(e.target.value)} helperText="Numele care apare pe site" required fullWidth/>
<TextField label="Nume" value={surname} onChange={e=>setSurname(e.target.value)} required fullWidth/>
    <TextField label="Prenume" value={name} onChange={e=>setName(e.target.value)} required fullWidth/>
        <TextField type="email" label="Adresa de email" value={email} onChange={e=>setEmail(e.target.value)} required fullWidth/>
<TextField type="password" label="Parola" value={password} onChange={e=>setPassword(e.target.value)} fullWidth/>
    <TextField type="password" label="Reintrodu parola" value={password2} onChange={e=>setPassword2(e.target.value)} fullWidth/>
    
    </Stack>
</Container>
    );
}