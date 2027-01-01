import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  TextField,
  Typography,
  FormControlLabel,
  Switch
} from "@material-ui/core";
import {
  ArrowUpward,
  DeleteOutline,
  FormatBold,
  FormatItalic,
  FormatListBulleted,
  FormatQuote,
  Link,
  Title
} from "@material-ui/icons";
import moment from "moment";
import { i18n } from "../../translate/i18n";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import AnnouncementCard, { httpsLink } from "../AnnouncementCard";

const t = key => i18n.t(`announcements.${key}`);
const local = value =>
  value ? moment(value).format("YYYY-MM-DDTHH:mm:ss") : "";
const empty = {
  title: "",
  text: "",
  status: true,
  priority: 3,
  footer: "",
  actionButtons: [],
  targetAudience: "all",
  scheduledAt: "",
  expiresAt: "",
  markdown: true
};
const tools = [
  [Title, "## ", "", "heading"],
  [FormatBold, "**", "**", "bold"],
  [FormatItalic, "*", "*", "italic"],
  [FormatListBulleted, "- ", "", "list"],
  [FormatQuote, "> ", "", "quote"],
  [Link, "[", "](https://)", "link"]
];

function Editor({ announcementId, onClose, reload }) {
  const [form, setForm] = useState(announcementId ? null : empty);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [header, setHeader] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const input = useRef(null);
  useEffect(() => {
    if (!announcementId) return;
    let active = true;
    api
      .get(`/announcements/${announcementId}`)
      .then(({ data }) => {
        if (active)
          setForm({
            ...data,
            status: !!data.status,
            priority: data.priority || 3,
            markdown: data.content != null,
            text: data.content ?? data.text,
            footer: data.footer || "",
            actionButtons: data.actionButtons || [],
            scheduledAt: local(data.scheduledAt),
            expiresAt: local(data.expiresAt)
          });
      })
      .catch(err => {
        if (active) {
          toastError(err);
          onClose();
        }
      });
    return () => {
      active = false;
    };
  }, [announcementId, onClose]);

  const change = patch => setForm(prev => ({ ...prev, ...patch }));
  const field = name => ({
    name,
    id: `announcement-${name}`,
    fullWidth: true,
    variant: "outlined",
    margin: "dense",
    label: t(`dialog.form.${name}`),
    value: form[name],
    onChange: e => change({ [name]: e.target.value })
  });
  const format = (before, after) => {
    const { selectionStart: start, selectionEnd: end } = input.current;
    const text = form.text;
    change({
      text:
        text.slice(0, start) +
        before +
        text.slice(start, end) +
        after +
        text.slice(end)
    });
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(
        start + before.length,
        end + before.length
      );
    });
  };
  const buttonChange = (index, patch) =>
    change({
      actionButtons: form.actionButtons.map((b, i) =>
        i === index ? { ...b, ...patch } : b
      )
    });
  const moveUp = index => {
    const buttons = [...form.actionButtons];
    [buttons[index - 1], buttons[index]] = [buttons[index], buttons[index - 1]];
    change({ actionButtons: buttons });
  };
  const fileField = isHeader => {
    const file = isHeader ? header : attachment;
    const setFile = isHeader ? setHeader : setAttachment;
    const name = isHeader ? "header" : "attachment";
    const remove = isHeader ? "removeHeader" : "removeAttachment";
    const existing = isHeader ? form.headerImagePath : form.mediaName;
    return (
      <Grid item xs={12} sm={6}>
        <Typography variant="subtitle2">{t(name)}</Typography>
        <Button
          component="label"
          variant="outlined"
          size="small"
          style={{ maxWidth: "100%", overflowWrap: "anywhere" }}
        >
          {file?.name ||
            (!form[remove] && existing && (isHeader ? t("image") : existing)) ||
            t("dialog.buttons.attach")}
          <input
            hidden
            type="file"
            accept={isHeader ? ".jpg,.jpeg,.png" : ".pdf,.xlsx,.jpg,.jpeg,.png"}
            onChange={e => {
              const selected = e.target.files[0];
              e.target.value = "";
              if (!selected) return;
              if (
                selected.size > (isHeader ? 2 : 10) * 1024 * 1024 ||
                (isHeader &&
                  !["image/png", "image/jpeg"].includes(selected.type))
              )
                return toastError("ERR_ANNOUNCEMENT_FILE");
              setFile(selected);
              change({ [remove]: false });
            }}
          />
        </Button>
        {(file || (!form[remove] && existing)) && (
          <IconButton
            aria-label={t("confirmationModal.deleteTitle")}
            onClick={() => {
              setFile(null);
              change({ [remove]: true });
            }}
          >
            <DeleteOutline />
          </IconButton>
        )}
      </Grid>
    );
  };

  const save = async e => {
    e.preventDefault();
    if (saving) return;
    const {
      title,
      text,
      markdown,
      priority,
      status,
      scheduledAt,
      expiresAt,
      targetAudience,
      actionButtons,
      footer,
      removeHeader,
      removeAttachment
    } = form;
    if (new Blob([text]).size > 20480 && (markdown || !announcementId))
      return toastError("ERR_ANNOUNCEMENT_CONTENT");
    if (!title.trim() || !text.trim())
      return toastError("ERR_ANNOUNCEMENT_INVALID");
    if (
      scheduledAt &&
      expiresAt &&
      new Date(expiresAt) <= new Date(scheduledAt)
    )
      return toastError("ERR_ANNOUNCEMENT_DATES");
    if (actionButtons.some(b => !httpsLink(b.url) || !b.label.trim()))
      return toastError("ERR_ANNOUNCEMENT_BUTTONS");
    const body = new FormData();
    body.append(
      "data",
      JSON.stringify({
        title,
        priority,
        status,
        targetAudience,
        footer,
        actionButtons,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        removeHeader,
        removeAttachment,
        ...(markdown ? { content: text } : { content: null, text })
      })
    );
    if (header) body.append("header", header);
    if (attachment) body.append("attachment", attachment);
    setSaving(true);
    try {
      if (announcementId)
        await api.put(`/announcements/${announcementId}`, body);
      else await api.post("/announcements", body);
      toast.success(t("toasts.success"));
      reload();
      onClose();
    } catch (err) {
      toastError(err);
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={saving ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      scroll="paper"
    >
      <DialogTitle>
        {t(announcementId ? "dialog.edit" : "dialog.add")}
      </DialogTitle>
      {!form ? (
        <LinearProgress />
      ) : (
        <form
          onSubmit={save}
          style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
        >
          <DialogContent dividers>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <TextField
                  {...field("title")}
                  required
                  inputProps={{ maxLength: 255 }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField {...field("status")} select>
                  <MenuItem value={true}>{t("filter.active")}</MenuItem>
                  <MenuItem value={false}>{t("filter.inactive")}</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField {...field("priority")} select>
                  {[1, 2, 3].map(value => (
                    <MenuItem value={value} key={value}>
                      {t(`priority${value}`)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField {...field("targetAudience")} select>
                  {["all", "admins", "users"].map(value => (
                    <MenuItem value={value} key={value}>
                      {t(value === "all" ? "filter.all" : value)}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              {["scheduledAt", "expiresAt"].map(key => (
                <Grid item key={key} xs={12} sm={6}>
                  <TextField
                    {...field(key)}
                    type="datetime-local"
                    inputProps={{ step: 1 }}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              ))}
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      color="primary"
                      checked={form.markdown}
                      onChange={(_, markdown) => change({ markdown })}
                    />
                  }
                  label={t("markdown")}
                />
                {form.markdown &&
                  tools.map(([Icon, start, end, label]) => (
                    <IconButton
                      key={label}
                      size="small"
                      title={t(label)}
                      aria-label={t(label)}
                      onClick={() => format(start, end)}
                    >
                      <Icon fontSize="small" />
                    </IconButton>
                  ))}
                <TextField
                  {...field("text")}
                  inputRef={input}
                  required
                  multiline
                  minRows={5}
                />
                <TextField
                  {...field("footer")}
                  inputProps={{ maxLength: 120 }}
                  helperText={`${form.footer.length}/120`}
                />
              </Grid>
              {fileField(true)}
              {fileField(false)}
              {form.actionButtons.map((button, index) => (
                <Grid
                  container
                  item
                  xs={12}
                  key={index}
                  alignItems="center"
                  spacing={1}
                >
                  <Grid item xs={4}>
                    <TextField
                      label={t("label")}
                      required
                      fullWidth
                      value={button.label}
                      inputProps={{ maxLength: 25 }}
                      onChange={e =>
                        buttonChange(index, { label: e.target.value })
                      }
                    />
                  </Grid>
                  <Grid item xs={5}>
                    <TextField
                      label={t("url")}
                      type="url"
                      required
                      fullWidth
                      value={button.url}
                      inputProps={{ maxLength: 2048 }}
                      error={!!button.url && !httpsLink(button.url)}
                      onChange={e =>
                        buttonChange(index, { url: e.target.value })
                      }
                    />
                  </Grid>
                  <Grid item xs={3}>
                    <IconButton
                      size="small"
                      disabled={!index}
                      aria-label={t("moveUp")}
                      onClick={() => moveUp(index)}
                    >
                      <ArrowUpward />
                    </IconButton>
                    <IconButton
                      size="small"
                      aria-label={t("confirmationModal.deleteTitle")}
                      onClick={() =>
                        change({
                          actionButtons: form.actionButtons.filter(
                            (_, i) => i !== index
                          )
                        })
                      }
                    >
                      <DeleteOutline />
                    </IconButton>
                  </Grid>
                </Grid>
              ))}
              <Grid item xs={12}>
                <Button
                  disabled={form.actionButtons.length >= 3}
                  onClick={() =>
                    change({
                      actionButtons: [
                        ...form.actionButtons,
                        { label: "", url: "" }
                      ]
                    })
                  }
                >
                  {t("addButton")}
                </Button>
                <Button color="primary" onClick={() => setPreview(!preview)}>
                  {t("preview")}
                </Button>
                {preview && (
                  <Box
                    p={2}
                    mt={1}
                    border={1}
                    borderColor="divider"
                    borderRadius={6}
                  >
                    <AnnouncementCard
                      preview
                      header={header}
                      record={{
                        ...form,
                        headerImagePath: form.removeHeader
                          ? null
                          : form.headerImagePath,
                        content: form.markdown ? form.text : null,
                        mediaName: form.removeAttachment
                          ? null
                          : attachment?.name || form.mediaName
                      }}
                    />
                  </Box>
                )}
              </Grid>
            </Grid>
          </DialogContent>
          {saving && <LinearProgress />}
          <DialogActions>
            <Button onClick={onClose} disabled={saving}>
              {t("dialog.buttons.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={saving}
              color="primary"
              variant="contained"
            >
              {t(announcementId ? "dialog.buttons.edit" : "dialog.buttons.add")}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
}

export default function AnnouncementModal({ open, ...props }) {
  return open ? <Editor {...props} /> : null;
}
