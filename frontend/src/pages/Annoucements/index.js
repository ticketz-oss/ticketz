import React, { useState, useCallback, useContext } from "react";
import { AuthContext } from "../../context/Auth/AuthContext";
import { Redirect } from "react-router-dom";
import { toast } from "react-toastify";

import { makeStyles } from "@material-ui/core/styles";
import Paper from "@material-ui/core/Paper";
import Button from "@material-ui/core/Button";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import IconButton from "@material-ui/core/IconButton";
import SearchIcon from "@material-ui/icons/Search";
import TextField from "@material-ui/core/TextField";
import InputAdornment from "@material-ui/core/InputAdornment";

import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";

import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import AnnouncementModal from "../../components/AnnouncementModal";
import ConfirmationModal from "../../components/ConfirmationModal";
import toastError from "../../errors/toastError";
import { Grid } from "@material-ui/core";
import Pagination from "@material-ui/lab/Pagination";
import useAnnouncements from "../../hooks/useAnnouncements";

const useStyles = makeStyles(theme => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(1),
    overflowY: "scroll",
    ...theme.scrollbarStyles
  }
}));

const Announcements = () => {
  const classes = useStyles();

  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState(null);
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [searchParam, setSearchParam] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const {
    loading,
    records: announcements,
    count,
    page,
    setPage,
    refresh
  } = useAnnouncements({ status: statusFilter, searchParam });

  const handleOpenAnnouncementModal = () => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(true);
  };

  const handleCloseAnnouncementModal = useCallback(() => {
    setSelectedAnnouncement(null);
    setAnnouncementModalOpen(false);
  }, []);

  const handleSearch = event => {
    setSearchParam(event.target.value.toLowerCase());
  };

  const handleEditAnnouncement = announcement => {
    setSelectedAnnouncement(announcement);
    setAnnouncementModalOpen(true);
  };

  const handleDeleteAnnouncement = async announcementId => {
    try {
      await api.delete(`/announcements/${announcementId}`);
      toast.success(i18n.t("announcements.toasts.deleted"));
    } catch (err) {
      toastError(err);
    }
    setDeletingAnnouncement(null);
    refresh();
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={
          deletingAnnouncement &&
          `${i18n.t("announcements.confirmationModal.deleteTitle")} ${
            deletingAnnouncement.title
          }?`
        }
        open={confirmModalOpen}
        onClose={setConfirmModalOpen}
        onConfirm={() => handleDeleteAnnouncement(deletingAnnouncement.id)}
      >
        {i18n.t("announcements.confirmationModal.deleteMessage")}
      </ConfirmationModal>
      <AnnouncementModal
        reload={refresh}
        open={announcementModalOpen}
        onClose={handleCloseAnnouncementModal}
        aria-labelledby="form-dialog-title"
        announcementId={selectedAnnouncement && selectedAnnouncement.id}
      />
      <MainHeader>
        <Grid style={{ width: "99.6%" }} container>
          <Grid xs={12} sm={6} item>
            <Title>{i18n.t("announcements.title")}</Title>
          </Grid>
          <Grid xs={12} sm={6} item>
            <Grid spacing={2} container>
              <Grid xs={12} sm={4} item>
                <TextField
                  fullWidth
                  placeholder={i18n.t("announcements.searchPlaceholder")}
                  type="search"
                  value={searchParam}
                  onChange={handleSearch}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon style={{ color: "gray" }} />
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid xs={12} sm={4} item>
                <TextField
                  fullWidth
                  label={i18n.t("announcements.filter.status")}
                  select
                  value={statusFilter}
                  onChange={e => {
                    setStatusFilter(e.target.value);
                  }}
                  SelectProps={{
                    native: true
                  }}
                >
                  <option value="all">
                    {i18n.t("announcements.filter.all")}
                  </option>
                  <option value="true">
                    {i18n.t("announcements.filter.active")}
                  </option>
                  <option value="false">
                    {i18n.t("announcements.filter.inactive")}
                  </option>
                </TextField>
              </Grid>
              <Grid xs={12} sm={4} item>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleOpenAnnouncementModal}
                  color="primary"
                >
                  {i18n.t("announcements.buttons.add")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </MainHeader>
      <Paper className={classes.mainPaper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell align="center">
                {i18n.t("announcements.table.title")}
              </TableCell>
              <TableCell align="center">
                {i18n.t("announcements.table.priority")}
              </TableCell>
              <TableCell align="center">
                {i18n.t("announcements.table.mediaName")}
              </TableCell>
              <TableCell align="center">
                {i18n.t("announcements.table.status")}
              </TableCell>
              <TableCell align="center">
                {i18n.t("announcements.table.actions")}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <>
              {announcements.map(announcement => (
                <TableRow key={announcement.id}>
                  <TableCell align="center">{announcement.title}</TableCell>
                  <TableCell align="center">
                    {i18n.t(
                      `announcements.priority${announcement.priority || 3}`
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {announcement.mediaName ?? "—"}
                  </TableCell>
                  <TableCell align="center">
                    {i18n.t(
                      announcement.status
                        ? "announcements.filter.active"
                        : "announcements.filter.inactive"
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      aria-label={i18n.t("announcements.dialog.edit")}
                      onClick={() => handleEditAnnouncement(announcement)}
                    >
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      size="small"
                      aria-label={i18n.t(
                        "announcements.confirmationModal.deleteTitle"
                      )}
                      onClick={() => {
                        setConfirmModalOpen(true);
                        setDeletingAnnouncement(announcement);
                      }}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {loading && <TableRowSkeleton columns={5} />}
            </>
          </TableBody>
        </Table>
      </Paper>
      {count > 20 && (
        <Pagination
          count={Math.ceil(count / 20)}
          page={page}
          onChange={(_, n) => setPage(n)}
        />
      )}
    </MainContainer>
  );
};

export default function AnnouncementsPage() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  return user?.super ? <Announcements /> : <Redirect to="/" />;
}
