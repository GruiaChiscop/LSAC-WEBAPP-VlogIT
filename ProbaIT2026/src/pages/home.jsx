import { Container, Link as MuiLink, Stack, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { apiFetch } from "../api.js";
import { useCurrentUser } from "../auth.js";
import VlogList from "../components/VlogList.jsx";

const visuallyHidden = {
    position: "absolute", width: 1, height: 1, overflow: "hidden",
    clip: "rect(0 0 0 0)", whiteSpace: "nowrap",
};

function RecentVlogs() {
    const query = useQuery({
        queryKey: ["vlogs", { limit: 10 }],
        queryFn: () => apiFetch("/api/vlogs?limit=10"),
    });
    return (
        <Stack component="section" spacing={2} aria-labelledby="recent-heading">
            <Typography variant="h5" component="h2" id="recent-heading">
                Vloguri recente
            </Typography>
            <VlogList query={query} emptyText="Nu a fost postat încă niciun vlog." showAuthor />
            <MuiLink component={Link} to="/vlogs" sx={{ alignSelf: "flex-start" }}>
                Vezi toate vlogurile
            </MuiLink>
        </Stack>
    );
}

function MyVlogs({ user }) {
    const query = useQuery({
        queryKey: ["vlogs", { author: user._id, limit: 5 }],
        queryFn: () => apiFetch(`/api/vlogs?author=${user._id}&limit=5`),
    });
    return (
        <Stack component="section" spacing={2} aria-labelledby="my-vlogs-heading">
            <Typography variant="h5" component="h2" id="my-vlogs-heading">
                Vlogurile mele
            </Typography>
            <VlogList query={query} emptyText="Nu ai postat încă niciun vlog." />
            <MuiLink component={Link} to="/my-vlogs" sx={{ alignSelf: "flex-start" }}>
                Vezi toate vlogurile mele
            </MuiLink>
        </Stack>
    );
}

function Join() {
    return (
        <Stack component="section" spacing={1} aria-labelledby="join-heading">
            <Typography variant="h5" component="h2" id="join-heading">
                Vrei să postezi și tu?
            </Typography>
            <Typography>
                <MuiLink component={Link} to="/login">Conectează-te</MuiLink> sau{" "}
                <MuiLink component={Link} to="/register">creează-ți un cont</MuiLink> pe Vlog IT.
            </Typography>
        </Stack>
    );
}

export default function Home() {
    const { data: user, isPending } = useCurrentUser();

    return (
        <Container maxWidth="md">
            <Stack spacing={4} sx={{ my: 4 }}>
                <Typography variant="h4" component="h1" sx={visuallyHidden}>
                    Vlog IT – pagina principală
                </Typography>
                <RecentVlogs />
                {!isPending && (user ? <MyVlogs user={user} /> : <Join />)}
            </Stack>
        </Container>
    );
}
