"use client"

import {
  Mail,
  Phone,
  MapPin,
  Clock,
  BookOpen,
  Monitor,
  ExternalLink,
  User,
  Info,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Contact, Resources } from "@/lib/types"

interface UnitInfoModalProps {
  contacts: Contact[]
  resources: Resources
}

export function UnitInfoModal({ contacts, resources }: UnitInfoModalProps) {
  const hasContacts = contacts.length > 0
  const hasTextbooks = resources.textbooks.length > 0
  const hasSoftware = resources.software.length > 0
  const hasLinks = resources.links.length > 0
  const hasResources = hasTextbooks || hasSoftware || hasLinks
  const hasContent = hasContacts || hasResources

  if (!hasContent) return null

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 rounded-lg"
        >
          <Info className="size-4" />
          <span className="hidden sm:inline">Unit Info</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] rounded-2xl max-w-fit!">
        <DialogHeader>
          <DialogTitle className="text-lg">
            Unit Info & Contacts
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Quick-access contacts, textbooks, and software for this unit.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-3">
          <div className="flex flex-col gap-6">
            {/* Contacts */}
            {hasContacts && (
              <section className="flex flex-col gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <User className="size-3.5" />
                  Contacts
                </h3>
                <div className="flex flex-col gap-2">
                  {contacts.map((c, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-secondary/30 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-foreground">
                            {c.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {c.role}
                          </span>
                        </div>
                        {c.email && (
                          <a
                            href={`mailto:${c.email}`}
                            className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                          >
                            <Mail className="size-3" />
                            Email
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                        {c.email && (
                          <a
                            href={`mailto:${c.email}`}
                            className="flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            <Mail className="size-3" />
                            {c.email}
                          </a>
                        )}
                        {c.phone && (
                          <a
                            href={`tel:${c.phone}`}
                            className="flex items-center gap-1 hover:text-primary transition-colors"
                          >
                            <Phone className="size-3" />
                            {c.phone}
                          </a>
                        )}
                        {c.office && (
                          <span className="flex items-center gap-1">
                            <MapPin className="size-3" />
                            {c.office}
                          </span>
                        )}
                        {c.consultationHours && (
                          <span className="flex items-center gap-1">
                            <Clock className="size-3" />
                            {c.consultationHours}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Textbooks */}
            {hasTextbooks && (
              <section className="flex flex-col gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <BookOpen className="size-3.5" />
                  Required Textbooks
                </h3>
                <div className="flex flex-col gap-1.5">
                  {resources.textbooks.map((book, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 rounded-lg px-3 py-2 bg-secondary/30"
                    >
                      <BookOpen className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                      <span className="text-sm text-foreground leading-relaxed">
                        {book}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Software */}
            {hasSoftware && (
              <section className="flex flex-col gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <Monitor className="size-3.5" />
                  Required Software
                </h3>
                <div className="flex flex-wrap gap-2">
                  {resources.software.map((sw, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="gap-1 rounded-lg py-1.5 text-xs"
                    >
                      <Monitor className="size-3" />
                      {sw}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            {/* Links */}
            {hasLinks && (
              <section className="flex flex-col gap-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <ExternalLink className="size-3.5" />
                  Important Links
                </h3>
                <div className="flex flex-col gap-1.5">
                  {resources.links.map((link, i) => (
                    <a
                      key={i}
                      href={link.startsWith("http") ? link : `https://${link}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-primary bg-secondary/30 hover:bg-secondary/60 transition-colors"
                    >
                      <ExternalLink className="size-3.5 shrink-0" />
                      <span className="truncate">{link}</span>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
