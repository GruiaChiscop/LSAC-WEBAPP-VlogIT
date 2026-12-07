import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    TextField
} from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import { signOut } from "../auth.js";

export default function DeleteAccountDialog({ open, onClose }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [password, setPassword] = useState("");

    const remove = useMutation({
        mutationFn: () => apiFetch("/api/auth/me", { method: "DELETE", body: JSON.stringify({ password }) }),
        onSuccess: () => {
            signOut(queryClient);
            navigate("/", { replace: true });
        },
    });

    const close = () => {
        if (remove.isPending) return;
        setPassword("");
        remove.reset();
        onClose();
    };

    const handleSubmit = e => {
        e.preventDefault();
        if (password) remove.mutate();
    };

    return (
        <Dialog open={open} onClose={close} aria-describedby="delete-account-description"
            slotProps={{ paper: { component: "form", onSubmit: handleSubmit, noValidate: true } }}>
            <DialogTitle>Ștergi contul definitiv?</DialogTitle>
            <DialogContent>
                <DialogContentText id="delete-account-description" sx={{ mb: 2 }}>
                    Contul tău, toate vlogurile tale (cu videoclipurile și imaginile încărcate), comentariile și aprecierile vor fi șterse. Acțiunea nu poate fi anulată.
                </DialogContentText>
                {remove.error && <Alert severity="error" sx={{ mb: 2 }}>{remove.error.message}</Alert>}
                <TextField type="password" label="Introdu parola pentru a confirma ștergerea contului" value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password" autoFocus required fullWidth />
            </DialogContent>
            <DialogActions>
                <Button onClick={close} disabled={remove.isPending}>Anulează</Button>
                <Button type="submit" color="error" variant="contained" disabled={!password || remove.isPending}>
                    {remove.isPending ? "Se șterge..." : "Șterge contul definitiv"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
