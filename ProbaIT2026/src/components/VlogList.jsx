import { Alert, Card, CardContent, CardMedia, CircularProgress, Stack, Typography } from "@mui/material";
import { dateFormat, formatLikes } from "../format.js";

export default function VlogList({ query, vlogs = query.data, emptyText, showAuthor = false }) {
    if (query.isPending) return <CircularProgress aria-label="Se încarcă vlogurile" />;
    if (query.error) return <Alert severity="error">{query.error.message}</Alert>;
    if (vlogs.length === 0) return <Typography>{emptyText}</Typography>;

    return (
        <Stack component="ul" spacing={2} sx={{ listStyle: "none", p: 0, m: 0 }}>
            {vlogs.map(vlog => (
                <Card component="li" key={vlog._id} variant="outlined">
                    {vlog.thumbnail && (
                        <CardMedia component="img" height="180" image={vlog.thumbnail} alt="" />
                    )}
                    <CardContent>
                        <Typography variant="h6" component="h3">{vlog.title}</Typography>
                        <Typography color="text.secondary">
                            {showAuthor && vlog.author && <>de {vlog.author.username} · </>}
                            {dateFormat.format(new Date(vlog.createdAt))} · {formatLikes(vlog.likesCount)}
                        </Typography>
                    </CardContent>
                </Card>
            ))}
        </Stack>
    );
}
