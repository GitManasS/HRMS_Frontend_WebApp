import React, { useEffect, useMemo, useState } from "react";
import {
  Box, Button, Card, CardActions, CardContent, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControl, FormControlLabel, Grid, LinearProgress, MenuItem, Radio, RadioGroup,
  Stack, Switch, Tab, Tabs, TextField, Typography,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import AddIcon from "@mui/icons-material/Add";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import { toast } from "react-toastify";
import api from "../../api/client";
import { extractErrorMessage } from "../../utils/errorMessage";
import { CardSkeleton, EmptyState, PageHeader, StatusChip } from "../ui";
import { useAuth } from "../../context/AuthContext";

const emptyCourse = {
  title: "", description: "", category: "", durationHours: 1, mandatory: false,
  instructor: "", issuesCertificate: false, certificateName: "", issuer: "",
};

export default function TrainingCatalog() {
  const { hasRole, user } = useAuth();
  const isAdmin = hasRole && hasRole("admin", "hr");
  const myId = user?.employee?.employeeid || user?.employeeid;

  const [tab, setTab] = useState(0);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [certs, setCerts] = useState([]);
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseOpen, setCourseOpen] = useState(false);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [progressOpen, setProgressOpen] = useState(null);
  const [progressForm, setProgressForm] = useState({ progressPercent: 0, score: "", feedback: "" });
  const [quizTarget, setQuizTarget] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, eRes, certRes, pRes] = await Promise.all([
        api.get("/api/training/courses"),
        api.get("/api/training/enrollments"),
        api.get("/api/training/certifications"),
        api.get("/api/training/learning-paths").catch(() => ({ data: { data: [] } })),
      ]);
      setCourses(cRes.data.data || []);
      setEnrollments(eRes.data.data || []);
      setCerts(certRes.data.data || []);
      setPaths(pRes.data.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const enrolledIds = useMemo(() => new Set(enrollments.map((e) => String(e.courseId?._id || e.courseId))), [enrollments]);

  const enroll = async (course) => {
    try {
      await api.post("/api/training/enrollments", { courseId: course._id });
      toast.success(`Enrolled in ${course.title}`);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const startCourse = async (enrollment) => {
    try {
      await api.patch(`/api/training/enrollments/${enrollment._id}`, { status: "in_progress" });
      toast.success("Started — good luck!");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const enrollInPath = async (pathId) => {
    try {
      await api.post(`/api/training/learning-paths/${pathId}/enroll`);
      toast.success("Enrolled in learning path — courses queued up!");
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const openQuiz = async (enrollment) => {
    try {
      const c = enrollment.courseId;
      const course = typeof c === "object" ? c : await api.get(`/api/training/courses/${c}`).then((r) => r.data.data);
      if (!course?.quiz?.questions?.length) return toast.error("This course has no quiz.");
      setQuizTarget({ enrollment, course });
      setQuizAnswers(new Array(course.quiz.questions.length).fill(-1));
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const submitQuiz = async () => {
    if (quizAnswers.some((a) => a < 0)) return toast.error("Answer every question before submitting.");
    try {
      const res = await api.post(`/api/training/enrollments/${quizTarget.enrollment._id}/quiz-attempt`, { answers: quizAnswers });
      const { score, passed, attemptsUsed, maxAttempts } = res.data.data;
      if (passed) toast.success(`Passed with ${score}%! 🎉`);
      else toast.warning(`Scored ${score}% (need ${quizTarget.course.quiz.passMarkPercent}%). Attempts: ${attemptsUsed}/${maxAttempts}`);
      setQuizTarget(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const openProgress = (enrollment) => {
    setProgressForm({
      progressPercent: enrollment.progressPercent || 0,
      score: enrollment.score || "",
      feedback: enrollment.feedback || "",
    });
    setProgressOpen(enrollment);
  };

  const saveProgress = async () => {
    try {
      const pct = Math.max(0, Math.min(100, Number(progressForm.progressPercent) || 0));
      const body = {
        progressPercent: pct,
        status: pct >= 100 ? "completed" : "in_progress",
        feedback: progressForm.feedback,
      };
      if (progressForm.score !== "") body.score = Number(progressForm.score);
      await api.patch(`/api/training/enrollments/${progressOpen._id}`, body);
      toast.success(pct >= 100 ? "Course completed! 🎉" : "Progress saved");
      setProgressOpen(null);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const createCourse = async () => {
    if (!courseForm.title) return toast.error("Title required");
    try {
      await api.post("/api/training/courses", {
        ...courseForm,
        durationHours: Number(courseForm.durationHours) || 1,
      });
      toast.success("Course created");
      setCourseOpen(false);
      setCourseForm(emptyCourse);
      load();
    } catch (err) { toast.error(extractErrorMessage(err)); }
  };

  const renderCatalogCard = (course) => {
    const alreadyEnrolled = enrolledIds.has(String(course._id));
    return (
      <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <CardContent sx={{ flex: 1 }}>
          <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between">
            <Typography variant="h6">{course.title}</Typography>
            {course.mandatory && <Chip size="small" label="Mandatory" color="warning" />}
          </Stack>
          {course.category && <Chip size="small" label={course.category} sx={{ mt: 1 }} />}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {course.description || "No description provided."}
          </Typography>
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">⏱ {course.durationHours || 1}h</Typography>
            {course.instructor && <Typography variant="caption" color="text.secondary">👤 {course.instructor}</Typography>}
            {course.issuesCertificate && <Typography variant="caption" color="success.main">🏆 Certificate</Typography>}
          </Stack>
        </CardContent>
        <CardActions>
          <Button
            size="small"
            variant={alreadyEnrolled ? "outlined" : "contained"}
            disabled={alreadyEnrolled}
            onClick={() => enroll(course)}
          >
            {alreadyEnrolled ? "Enrolled" : "Enroll"}
          </Button>
        </CardActions>
      </Card>
    );
  };

  const renderEnrollmentCard = (enr) => {
    const course = enr.courseId || {};
    const isDone = enr.status === "completed";
    return (
      <Card sx={{ height: "100%" }}>
        <CardContent>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
            <Typography variant="h6">{course.title || "Course"}</Typography>
            <StatusChip status={enr.status} />
          </Stack>
          <Box sx={{ mt: 2 }}>
            <LinearProgress variant="determinate" value={enr.progressPercent || 0} />
            <Typography variant="caption" color="text.secondary">
              {enr.progressPercent || 0}% complete
              {enr.score != null && ` · Score: ${enr.score}`}
            </Typography>
          </Box>
          {enr.completedAt && (
            <Typography variant="caption" display="block" sx={{ mt: 1 }}>
              Completed {new Date(enr.completedAt).toLocaleDateString()}
            </Typography>
          )}
        </CardContent>
        <CardActions>
          {enr.status === "enrolled" && (
            <Button size="small" startIcon={<PlayCircleIcon />} onClick={() => startCourse(enr)}>Start</Button>
          )}
          {!isDone && enr.status !== "dropped" && (
            <Button size="small" onClick={() => openProgress(enr)}>Update progress</Button>
          )}
          {!isDone && course?.quiz?.questions?.length > 0 && (
            <Button size="small" color="secondary" onClick={() => openQuiz(enr)}>Take quiz</Button>
          )}
          {enr.dueBy && !isDone && (
            <Chip size="small"
              label={`Due ${new Date(enr.dueBy).toLocaleDateString()}`}
              color={new Date(enr.dueBy) < new Date() ? "error" : "warning"}
              variant="outlined" />
          )}
          {isDone && <Button size="small" startIcon={<CheckCircleIcon />} disabled>Done</Button>}
        </CardActions>
      </Card>
    );
  };

  const renderCertCard = (c) => (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center">
          <WorkspacePremiumIcon color="warning" />
          <Typography variant="h6">{c.name}</Typography>
        </Stack>
        {c.issuer && <Typography variant="body2" color="text.secondary">Issued by {c.issuer}</Typography>}
        <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
          {c.issuedOn && <Typography variant="caption">Issued: {new Date(c.issuedOn).toLocaleDateString()}</Typography>}
          {c.expiresOn && <Typography variant="caption">Expires: {new Date(c.expiresOn).toLocaleDateString()}</Typography>}
        </Stack>
        {c.certificateUrl && (
          <Button size="small" href={c.certificateUrl} target="_blank" rel="noopener" sx={{ mt: 1 }}>
            View certificate
          </Button>
        )}
      </CardContent>
    </Card>
  );

  const renderPathCard = (path) => (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <CardContent sx={{ flex: 1 }}>
        <Typography variant="h6">{path.name}</Typography>
        {path.category && <Chip size="small" label={path.category} sx={{ mt: 1 }} />}
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {path.description}
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2 }}>
          {path.courses?.length || 0} course{path.courses?.length === 1 ? "" : "s"}
          {path.durationEstimateHours && ` · ~${path.durationEstimateHours}h`}
          {path.enforceOrder && " · Sequential"}
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ mt: 1, flexWrap: "wrap" }}>
          {(path.courses || []).slice(0, 3).map((c, i) => (
            <Chip key={i} size="small" variant="outlined" label={c.courseId?.title || `Course ${i + 1}`} />
          ))}
          {path.courses?.length > 3 && <Chip size="small" label={`+${path.courses.length - 3}`} />}
        </Stack>
      </CardContent>
      <CardActions>
        <Button size="small" variant="contained" onClick={() => enrollInPath(path._id)}>
          Enroll in path
        </Button>
      </CardActions>
    </Card>
  );

  const tabPanes = [
    {
      label: `Catalog (${courses.length})`,
      items: courses,
      render: renderCatalogCard,
      emptyTitle: "No courses available",
      emptyMsg: "Check back later or ask HR to publish training.",
    },
    {
      label: `My Learning (${enrollments.length})`,
      items: enrollments,
      render: renderEnrollmentCard,
      emptyTitle: "No enrollments yet",
      emptyMsg: "Enroll in a course from the catalog to get started.",
    },
    {
      label: `Paths (${paths.length})`,
      items: paths,
      render: renderPathCard,
      emptyTitle: "No learning paths yet",
      emptyMsg: "Multi-course tracks will appear here once HR publishes them.",
    },
    {
      label: `Certifications (${certs.length})`,
      items: certs,
      render: renderCertCard,
      emptyTitle: "No certifications yet",
      emptyMsg: "Complete a course to earn your first certificate.",
    },
  ];
  const pane = tabPanes[tab];

  return (
    <Box p={3}>
      <PageHeader
        title="Learning & Development"
        subtitle="Grow your skills with internal training, on-demand courses, and certifications."
        icon={<SchoolIcon />}
        actions={isAdmin ? [
          <Button key="new" variant="contained" startIcon={<AddIcon />} onClick={() => setCourseOpen(true)}>
            New course
          </Button>,
        ] : undefined}
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        {tabPanes.map((t, i) => <Tab key={i} label={t.label} />)}
      </Tabs>

      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}><CardSkeleton /></Grid>
          ))}
        </Grid>
      ) : pane.items.length === 0 ? (
        <EmptyState title={pane.emptyTitle} message={pane.emptyMsg} />
      ) : (
        <Grid container spacing={2}>
          {pane.items.map((it) => (
            <Grid item xs={12} sm={6} md={4} key={it._id}>{pane.render(it)}</Grid>
          ))}
        </Grid>
      )}

      {/* Admin: create new course */}
      <Dialog open={courseOpen} onClose={() => setCourseOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>New Course</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Title *" value={courseForm.title}
              onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} fullWidth />
            <TextField label="Description" value={courseForm.description}
              onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} fullWidth multiline rows={3} />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="Category" value={courseForm.category}
                  onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} fullWidth />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Duration (hours)" type="number" value={courseForm.durationHours}
                  onChange={(e) => setCourseForm({ ...courseForm, durationHours: e.target.value })} fullWidth />
              </Grid>
            </Grid>
            <TextField label="Instructor" value={courseForm.instructor}
              onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })} fullWidth />
            <FormControlLabel
              control={<Switch checked={courseForm.mandatory}
                onChange={(e) => setCourseForm({ ...courseForm, mandatory: e.target.checked })} />}
              label="Mandatory course"
            />
            <FormControlLabel
              control={<Switch checked={courseForm.issuesCertificate}
                onChange={(e) => setCourseForm({ ...courseForm, issuesCertificate: e.target.checked })} />}
              label="Issue a certificate on completion"
            />
            {courseForm.issuesCertificate && (
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField label="Certificate name" value={courseForm.certificateName}
                    onChange={(e) => setCourseForm({ ...courseForm, certificateName: e.target.value })} fullWidth />
                </Grid>
                <Grid item xs={6}>
                  <TextField label="Issuer" value={courseForm.issuer}
                    onChange={(e) => setCourseForm({ ...courseForm, issuer: e.target.value })} fullWidth />
                </Grid>
              </Grid>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCourseOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={createCourse}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* Quiz dialog */}
      <Dialog open={!!quizTarget} onClose={() => setQuizTarget(null)} maxWidth="md" fullWidth>
        <DialogTitle>
          Quiz: {quizTarget?.course?.title}
          <Typography variant="caption" display="block" color="text.secondary">
            Pass mark: {quizTarget?.course?.quiz?.passMarkPercent}% · Attempts remaining: {(quizTarget?.course?.quiz?.maxAttempts || 3) - (quizTarget?.enrollment?.quizAttempts?.length || 0)}
          </Typography>
        </DialogTitle>
        <DialogContent>
          {(quizTarget?.course?.quiz?.questions || []).map((q, i) => (
            <Box key={i} sx={{ mb: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>{i + 1}. {q.question}</Typography>
              <FormControl>
                <RadioGroup
                  value={quizAnswers[i] ?? -1}
                  onChange={(e) => {
                    const copy = [...quizAnswers];
                    copy[i] = Number(e.target.value);
                    setQuizAnswers(copy);
                  }}
                >
                  {q.options.map((opt, j) => (
                    <FormControlLabel key={j} value={j} control={<Radio />} label={opt} />
                  ))}
                </RadioGroup>
              </FormControl>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQuizTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={submitQuiz}>Submit quiz</Button>
        </DialogActions>
      </Dialog>

      {/* Employee: update enrollment progress */}
      <Dialog open={Boolean(progressOpen)} onClose={() => setProgressOpen(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Progress</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Progress (%)"
              type="number"
              inputProps={{ min: 0, max: 100 }}
              value={progressForm.progressPercent}
              onChange={(e) => setProgressForm({ ...progressForm, progressPercent: e.target.value })}
              helperText="100% marks the course complete and issues any applicable certificate"
            />
            <TextField
              label="Score (optional)"
              type="number"
              value={progressForm.score}
              onChange={(e) => setProgressForm({ ...progressForm, score: e.target.value })}
            />
            <TextField
              label="Feedback (optional)"
              value={progressForm.feedback}
              onChange={(e) => setProgressForm({ ...progressForm, feedback: e.target.value })}
              multiline rows={3}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProgressOpen(null)}>Cancel</Button>
          <Button variant="contained" onClick={saveProgress}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
