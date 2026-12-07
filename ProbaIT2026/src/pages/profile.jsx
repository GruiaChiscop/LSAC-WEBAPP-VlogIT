import {
    Container,
    Typography,
    Stack,
    Button,
    Alert,
    CircularProgress
} from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import { signOut, useCurrentUser } from "../auth.js";
import EditAccountForm from "../components/EditAccountForm.jsx";
import DeleteAccountDialog from "../components/DeleteAccountDialog.jsx";
import VlogList from "../components/VlogList.jsx";
import { dateFormat } from "../format.js";


export default function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const editButtonRef = useRef(null);
    const returnFocus = useRef(false);

    useEffect(() => {
        if (!editing && returnFocus.current) {
            returnFocus.current = false;
            editButtonRef.current?.focus();
        }
    }, [editing]);

    const userQuery = useCurrentUser();
    const user = userQuery.data;
    const vlogsQuery = useQuery({
        queryKey: ["vlogs", { author: user?._id }],
        queryFn: () => apiFetch(`/api/vlogs?author=${user._id}`),
        enabled: Boolean(user),
    });

    if (userQuery.data === null) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    const startEditing = () => {
        setSaved(false);
        setEditing(true);
    };

    const finishEditing = () => {
        returnFocus.current = true;
        setSaved(true);
        setEditing(false);
    };

    const logout = () => {
        signOut(queryClient);
        navigate("/", { replace: true });
    };

    if (userQuery.isPending) {
        return (
            <Container maxWidth="md" sx={{ my: 4 }}>
                <CircularProgress aria-label="Se încarcă profilul" />
            </Container>
        );
    }
    if (userQuery.error) {
        return (
            <Container maxWidth="md" sx={{ my: 4 }}>
                <Alert severity="error">{userQuery.error.message}</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="md">
            <Stack spacing={3} sx={{ my: 4 }}>
                <Typography variant="h4" component="h1">
                    {user.username}
                </Typography>

                <Stack component="section" spacing={1} aria-labelledby="account-heading">
                    <Typography variant="h5" component="h2" id="account-heading">
                        Datele contului
                    </Typography>
                    {editing ? (
                        <EditAccountForm user={user} onDone={finishEditing} />
                    ) : (
                        <>
                            {saved && <Alert severity="success">Datele au fost salvate.</Alert>}
                            <Stack component="dl" spacing={1} sx={{ m: 0, "& dd": { m: 0, mb: 1 }, "& dt": { fontWeight: "bold" } }}>
                                <dt>Nume de utilizator</dt>
                                <dd>{user.username}</dd>
                                <dt>Nume</dt>
                                <dd>{user.surname} {user.name}</dd>
                                <dt>Email</dt>
                                <dd>{user.email}</dd>
                                <dt>Telefon</dt>
                                <dd>{user.phone || "Necompletat"}</dd>
                                <dt>Membru din</dt>
                                <dd>{dateFormat.format(new Date(user.createdAt))}</dd>
                            </Stack>
                            <Button ref={editButtonRef} variant="outlined" onClick={startEditing} sx={{ alignSelf: "flex-start" }}>
                                Editează datele
                            </Button>
                        </>
                    )}
                </Stack>

                <Stack component="section" spacing={2} aria-labelledby="vlogs-heading">
                    <Typography variant="h5" component="h2" id="vlogs-heading">
                        Vlogurile mele
                    </Typography>
                    <VlogList query={vlogsQuery} emptyText="Nu ai postat încă niciun vlog." />
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <Button variant="outlined" onClick={logout}>
                        Ieși din cont
                    </Button>
                    <Button variant="outlined" color="error" onClick={() => setDeleteOpen(true)}>
                        Șterge contul
                    </Button>
                </Stack>
                <DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} />
            </Stack>
        </Container>
    );
}
