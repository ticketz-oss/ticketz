import React, { useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import AnnouncementIcon from "@material-ui/icons/Announcement";
import {
  Badge,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Dialog,
  Typography,
  DialogContent,
  DialogActions,
  Button,
  Popover,
  FormControlLabel,
  Switch,
  LinearProgress
} from "@material-ui/core";
import Pagination from "@material-ui/lab/Pagination";
import moment from "moment";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import useAnnouncements from "../../hooks/useAnnouncements";
import AnnouncementCard from "../AnnouncementCard";

const useStyles = makeStyles(theme => ({
  icon: { color: theme.palette.primary.contrastText },
  list: {
    width: "min(360px, 90vw)",
    maxHeight: "60vh",
    padding: theme.spacing(1),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  unread: {
    background: theme.palette.action.hover,
    "& .MuiListItemText-primary": { fontWeight: "bold" }
  }
}));

function AnnouncementDialog({ item, close, refresh, version }) {
  const [record, setRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    api
      .get(`/announcements/${item.id}`, { params: { view: "feed" } })
      .then(({ data }) => {
        if (active) setRecord(data);
      })
      .catch(err => {
        if (active) {
          toastError(err);
          close(null);
          refresh();
        }
      });
    return () => {
      active = false;
    };
  }, [item.id, close, refresh, version]);
  const mark = async () => {
    setSaving(true);
    try {
      await api.post(`/announcements/${item.id}/read`);
      refresh();
      close(null);
    } catch (err) {
      toastError(err);
      setSaving(false);
    }
  };
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={() => close(null)}
      aria-label={item.title}
    >
      <DialogContent>
        {record ? <AnnouncementCard record={record} /> : <LinearProgress />}
        {item.readAt && (
          <Typography variant="caption">
            {i18n.t("announcements.dialog.readAt")}{" "}
            {moment(item.readAt).format("L LT")}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        {!item.isRead && (
          <Button
            disabled={!record || saving}
            onClick={mark}
            color="primary"
            variant="contained"
          >
            {i18n.t("announcements.dialog.buttons.markAsRead")}
          </Button>
        )}
        <Button onClick={() => close(null)}>
          {i18n.t("announcements.dialog.buttons.close")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function AnnouncementsPopover() {
  const classes = useStyles();
  const [anchor, setAnchor] = useState(null);
  const [selected, setSelected] = useState(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const {
    records,
    count,
    unreadCount,
    page,
    setPage,
    loading,
    refresh,
    version
  } = useAnnouncements({ unreadOnly });
  const item = records.find(row => row.id === selected);
  useEffect(() => {
    if (!item) setSelected(null);
  }, [item]);
  return (
    <div>
      {item && (
        <AnnouncementDialog
          item={item}
          version={version}
          refresh={refresh}
          close={setSelected}
        />
      )}
      <IconButton
        aria-label={i18n.t("announcements.title")}
        onClick={event => {
          setAnchor(event.currentTarget);
          refresh();
        }}
      >
        <Badge
          overlap="rectangular"
          color="secondary"
          badgeContent={unreadCount}
        >
          <AnnouncementIcon className={classes.icon} />
        </Badge>
      </IconButton>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <div className={classes.list}>
          <FormControlLabel
            control={
              <Switch
                checked={unreadOnly}
                color="primary"
                onChange={(_, checked) => setUnreadOnly(checked)}
              />
            }
            label={i18n.t("announcements.unreadOnly")}
          />
          {loading && <LinearProgress />}
          <List dense>
            {records.map(row => (
              <ListItem
                button
                key={row.id}
                className={row.isRead ? undefined : classes.unread}
                style={{
                  borderLeft: `4px solid ${[null, "#b81111", "orange", "grey"][row.priority] || "grey"}`,
                  overflowWrap: "anywhere"
                }}
                onClick={() => {
                  setSelected(row.id);
                  setAnchor(null);
                }}
              >
                <ListItemText
                  primary={row.title}
                  secondary={moment(row.createdAt).format("L")}
                />
              </ListItem>
            ))}
            {!loading && !records.length && (
              <ListItemText
                primary={i18n.t("tickets.notification.nomessages")}
              />
            )}
          </List>
          {count > 20 && (
            <Pagination
              size="small"
              count={Math.ceil(count / 20)}
              page={page}
              onChange={(_, n) => setPage(n)}
            />
          )}
        </div>
      </Popover>
    </div>
  );
}
