"use client";

import {
  Button,
  Card,
  Description,
  FieldError,
  Input,
  Label,
  ListBox,
  Select,
  Spinner,
  TextArea,
  TextField,
} from "@heroui/react";
import { useState } from "react";
import { LuCalendar, LuImage, LuMapPin } from "react-icons/lu";
import {
  EVENT_TYPES,
  isValidHttpUrl,
  toLocalDateTimeInputValue,
} from "@/lib/constants";

function validateFormValues(values) {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = "Event title is required.";
  } else if (values.title.trim().length < 3) {
    errors.title = "Event title must be at least 3 characters.";
  } else if (values.title.trim().length > 150) {
    errors.title = "Event title cannot exceed 150 characters.";
  }

  if (!values.description.trim()) {
    errors.description = "Description is required.";
  } else if (values.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters.";
  }

  if (!EVENT_TYPES.includes(values.eventType)) {
    errors.eventType = "Please choose a valid event type.";
  }

  if (!isValidHttpUrl(values.thumbnail)) {
    errors.thumbnail = "Thumbnail must be a valid HTTP or HTTPS image URL.";
  }

  if (!values.location.trim()) {
    errors.location = "Location is required.";
  }

  if (!values.eventDate) {
    errors.eventDate = "Please select a future event date and time.";
  } else {
    const parsed = new Date(values.eventDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.eventDate = "Please enter a valid date and time.";
    } else if (parsed.getTime() <= Date.now()) {
      errors.eventDate = "Event date must be in the future.";
    }
  }

  return errors;
}

export function EventForm({
  initialValues = null,
  submitLabel = "Create Event",
  submittingLabel = "Creating Event...",
  isSubmitting = false,
  serverErrors = null,
  onSubmit,
}) {
  const [title, setTitle] = useState(initialValues?.title || "");
  const [description, setDescription] = useState(initialValues?.description || "");
  const [eventType, setEventType] = useState(initialValues?.eventType || "Cleanup");
  const [thumbnail, setThumbnail] = useState(initialValues?.thumbnail || "");
  const [location, setLocation] = useState(initialValues?.location || "");
  const [eventDate, setEventDate] = useState(
    initialValues?.eventDate ? toLocalDateTimeInputValue(initialValues.eventDate) : ""
  );
  const [clientErrors, setClientErrors] = useState({});
  const [previewFailed, setPreviewFailed] = useState(false);

  const errors = {
    ...(serverErrors || {}),
    ...clientErrors,
  };

  const [minDateTime] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 5 * 60 * 1000).toISOString())
  );

  function clearFieldError(field) {
    if (clientErrors[field]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();

    const values = {
      title,
      description,
      eventType,
      thumbnail,
      location,
      eventDate,
    };

    const validationErrors = validateFormValues(values);
    if (Object.keys(validationErrors).length > 0) {
      setClientErrors(validationErrors);
      return;
    }

    setClientErrors({});

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      eventType,
      thumbnail: thumbnail.trim(),
      location: location.trim(),
      eventDate: new Date(eventDate).toISOString(),
    });
  }

  const showPreview = isValidHttpUrl(thumbnail) && !previewFailed;

  return (
    <Card className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xs sm:p-8">
      <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
        <TextField
          isRequired
          fullWidth
          name="title"
          value={title}
          isInvalid={Boolean(errors.title)}
          onChange={(val) => {
            setTitle(val);
            clearFieldError("title");
          }}
        >
          <Label>Title</Label>
          <Input placeholder="e.g., Community Riverbank Cleanup Drive" />
          {errors.title ? <FieldError>{errors.title}</FieldError> : null}
        </TextField>

        <TextField
          isRequired
          fullWidth
          name="description"
          value={description}
          isInvalid={Boolean(errors.description)}
          onChange={(val) => {
            setDescription(val);
            clearFieldError("description");
          }}
        >
          <Label>Description</Label>
          <TextArea
            rows={4}
            placeholder="Share the mission, meeting instructions, what to bring, and expected community impact..."
          />
          {errors.description ? <FieldError>{errors.description}</FieldError> : null}
        </TextField>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <Select
              fullWidth
              isRequired
              name="eventType"
              placeholder="Select event type"
              value={eventType}
              isInvalid={Boolean(errors.eventType)}
              onChange={(val) => {
                if (val) {
                  setEventType(String(val));
                  clearFieldError("eventType");
                }
              }}
            >
              <Label>Event Type</Label>
              <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {EVENT_TYPES.map((type) => (
                    <ListBox.Item key={type} id={type} textValue={type}>
                      {type}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>
            {errors.eventType ? (
              <p className="mt-1.5 text-xs text-danger">{errors.eventType}</p>
            ) : null}
          </div>

          <TextField
            isRequired
            fullWidth
            name="location"
            value={location}
            isInvalid={Boolean(errors.location)}
            onChange={(val) => {
              setLocation(val);
              clearFieldError("location");
            }}
          >
            <Label>Location</Label>
            <div className="relative">
              <Input
                placeholder="e.g., Hatirjheel Park, Dhaka"
                className="w-full pl-9"
              />
              <LuMapPin
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
            </div>
            {errors.location ? <FieldError>{errors.location}</FieldError> : null}
          </TextField>
        </div>

        <TextField
          isRequired
          fullWidth
          name="thumbnail"
          type="url"
          value={thumbnail}
          isInvalid={Boolean(errors.thumbnail)}
          onChange={(val) => {
            setThumbnail(val);
            setPreviewFailed(false);
            clearFieldError("thumbnail");
          }}
        >
          <Label>Thumbnail Image URL</Label>
          <div className="relative">
            <Input
              placeholder="https://example.com/community-event.jpg"
              className="w-full pl-9"
            />
            <LuImage
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
          </div>
          {errors.thumbnail ? (
            <FieldError>{errors.thumbnail}</FieldError>
          ) : (
            <Description>Provide a valid HTTP or HTTPS image URL for the event card.</Description>
          )}
        </TextField>

        {showPreview ? (
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)]">
            <div className="border-b border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-muted)]">
              Thumbnail Preview
            </div>
            <div className="aspect-[16/9] max-h-56 w-full overflow-hidden">
              <img
                src={thumbnail.trim()}
                alt="Event thumbnail preview"
                onError={() => setPreviewFailed(true)}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        ) : null}

        <TextField
          isRequired
          fullWidth
          name="eventDate"
          value={eventDate}
          isInvalid={Boolean(errors.eventDate)}
          onChange={(val) => {
            setEventDate(val);
            clearFieldError("eventDate");
          }}
        >
          <Label>Future Date &amp; Time</Label>
          <div className="relative">
            <Input
              type="datetime-local"
              min={minDateTime}
              className="w-full pl-9"
            />
            <LuCalendar
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
          </div>
          {errors.eventDate ? (
            <FieldError>{errors.eventDate}</FieldError>
          ) : (
            <Description>Choose a date and time in the future.</Description>
          )}
        </TextField>

        <Button
          type="submit"
          fullWidth
          size="lg"
          isDisabled={isSubmitting}
          className="mt-2 h-11 rounded-lg bg-[var(--accent-cta)] font-semibold text-white hover:bg-[var(--accent-cta-hover)]"
        >
          {isSubmitting ? <Spinner color="current" size="sm" /> : null}
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </form>
    </Card>
  );
}
