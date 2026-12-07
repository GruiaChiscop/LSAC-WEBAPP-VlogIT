import {
    Container,
    Typography,
    Stack,
    Button,
    Alert,
    CircularProgress,
    Card,
    CardContent,
    CardMedia
} from "@mui/material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api.js";
import EditAccountForm from "../components/EditAccountForm.jsx";
import DeleteAccountDialog from "../components/DeleteAccountDialog.jsx";

const dateFormat = new Intl.DateTimeFormat("ro", { dateStyle: "long" });

const formatLikes = n => {
    if (n === 1) return "o apreciere";
    const lastTwo = n % 100;
    return n >= 20 && (lastTwo === 0 || lastTwo >= 20) ? `${n} de aprecieri` : `${n} aprecieri`;
};

export default function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const queryClient = useQueryClient();
    const hasToken = Boolean(localStorage.getItem("token"));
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

    const userQuery = useQuery({
        queryKey: ["me"],
        queryFn: () => apiFetch("/api/auth/me"),
        enabled: hasToken,
        retry: false,
    });
    const user = userQuery.data;
    const vlogsQuery = useQuery({
        queryKey: ["vlogs", { author: user?._id }],
        queryFn: () => apiFetch(`/api/vlogs?author=${user._id}`),
        enabled: Boolean(user),
    });

    if (!hasToken || userQuery.error?.status === 401) {
        localStorage.removeItem("token");
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    const startEditing = () => {
        setSaved(false);
        setEditing(true);
    };

    const finishEditing = didSave => {
        returnFocus.current = true;
        setSaved(didSave);
        setEditing(false);
    };

    const logout = () => {
        localStorage.removeItem("token");
        queryClient.clear();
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
                    {vlogsQuery.isPending && <CircularProgress aria-label="Se încarcă vlogurile" />}
                    {vlogsQuery.error && <Alert severity="error">{vlogsQuery.error.message}</Alert>}
                    {vlogsQuery.data?.length === 0 && <Typography>Nu ai postat încă niciun vlog.</Typography>}
                    {vlogsQuery.data?.length > 0 && (
                        <Stack component="ul" spacing={2} sx={{ listStyle: "none", p: 0, m: 0 }}>
                            {vlogsQuery.data.map(vlog => (
                                <Card component="li" key={vlog._id} variant="outlined">
                                    {vlog.thumbnail && (
                                        <CardMedia component="img" height="180" image={vlog.thumbnail} alt="" />
                                    )}
                                    <CardContent>
                                        <Typography variant="h6" component="h3">{vlog.title}</Typography>
                                        <Typography color="text.secondary">
                                            {dateFormat.format(new Date(vlog.createdAt))} · {formatLikes(vlog.likesCount)}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            ))}
                        </Stack>
                    )}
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
