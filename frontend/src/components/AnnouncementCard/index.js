import React, { useEffect, useMemo, useState } from "react";
import MarkdownIt from "markdown-it";
import { Button, Typography, Box } from "@material-ui/core";
import GetAppIcon from "@material-ui/icons/GetApp";
import OpenInNewIcon from "@material-ui/icons/OpenInNew";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";

export function httpsLink(value) {
  if (
    typeof value !== "string" ||
    value.length > 2048 ||
    !/^https:\/\/[^/?#\\\s]+/i.test(value) ||
    /[\s\\]/.test(value)
  )
    return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

// Build React nodes from a small set of tokens. No HTML output or remote images.
const parser = new MarkdownIt("commonmark", { html: false });
const allowed = new Set([
  "p",
  "strong",
  "em",
  "ul",
  "ol",
  "li",
  "blockquote",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a"
]);
function renderTokens(tokens) {
  const stack = [{ children: [] }];
  tokens.forEach((token, key) => {
    const parent = stack[stack.length - 1];
    const { tag, type } = token;
    if (type === "inline")
      parent.children.push(
        <React.Fragment key={key}>
          {renderTokens(token.children)}
        </React.Fragment>
      );
    else if (type === "softbreak" || type === "hardbreak")
      parent.children.push(<br key={key} />);
    else if (allowed.has(tag) && token.nesting === 1) {
      const href = token.attrGet("href");
      const link = tag === "a" && httpsLink(href);
      stack.push({
        tag: tag === "a" && !link ? "span" : tag,
        props: link
          ? { href, rel: "noopener noreferrer", target: "_blank" }
          : {},
        children: []
      });
    } else if (allowed.has(tag) && token.nesting === -1) {
      const el = stack.pop();
      stack[stack.length - 1].children.push(
        React.createElement(el.tag, { key, ...el.props }, el.children)
      );
    } else parent.children.push(token.content);
  });
  return stack[0].children;
}

function Header({ record, preview, header }) {
  const [src, setSrc] = useState(null);
  const { id, headerImagePath, title } = record;
  useEffect(() => {
    let active = true;
    let url;
    setSrc(null);
    const show = blob => {
      if (active) {
        url = URL.createObjectURL(blob);
        setSrc(url);
      }
    };
    if (header) show(header);
    else if (headerImagePath)
      api
        .get(`/announcements/${id}/header-image`, {
          params: { view: preview ? "admin" : "feed" },
          responseType: "blob"
        })
        .then(res => show(res.data))
        .catch(err => {
          if (active) toastError(err);
        });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [header, id, headerImagePath, preview]);
  return src ? (
    <img
      loading="lazy"
      decoding="async"
      style={{
        maxWidth: "100%",
        maxHeight: 320,
        display: "block",
        margin: "auto"
      }}
      src={src}
      alt={title}
    />
  ) : (
    <Typography variant="h6">{title}</Typography>
  );
}

export default function AnnouncementCard({ record, header, preview = false }) {
  const { id, content, text, footer, mediaName, actionButtons } = record;
  const body = useMemo(
    () =>
      content ? (
        renderTokens(parser.parse(content, {}))
      ) : (
        <Typography style={{ whiteSpace: "pre-wrap" }}>{text}</Typography>
      ),
    [content, text]
  );
  const download = async () => {
    try {
      const { data } = await api.get(`/announcements/${id}/download`, {
        params: { view: "feed" },
        responseType: "blob"
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(data);
      a.download = mediaName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (err) {
      toastError(err);
    }
  };
  return (
    <Box style={{ overflowWrap: "anywhere" }}>
      <Header record={record} header={header} preview={preview} />
      <Box my={2}>{body}</Box>
      {footer && (
        <Typography variant="body2" color="textSecondary">
          {footer}
        </Typography>
      )}
      {mediaName && (
        <Button
          disabled={preview}
          startIcon={<GetAppIcon />}
          onClick={download}
        >
          {i18n.t("announcements.download")} {mediaName}
        </Button>
      )}
      {actionButtons
        ?.filter(button => httpsLink(button.url))
        .slice(0, 3)
        .map(({ label, url }, index) => (
          <Box mt={1} key={index}>
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              endIcon={<OpenInNewIcon />}
            >
              {label}
            </Button>
          </Box>
        ))}
    </Box>
  );
}
