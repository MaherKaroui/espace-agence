import React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { styles as s } from './_shared'

export interface AuditDemain {
  organisme: string
  perimetre: string
  typeAudit: string
  certificateur: string
  auditeur: string
  statut: string
  periode?: string
  observation?: string
}

interface Props {
  dateLabel?: string
  audits?: AuditDemain[]
  appUrl?: string
}

const Row = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </>
  ) : null

const Email = ({ dateLabel, audits = [], appUrl }: Props) => (
  <Html lang="fr">
    <Head />
    <Preview>
      {audits.length === 0 ? `Aucun audit Qualiopi ${dateLabel ?? 'demain'}` : `${audits.length} audit(s) Qualiopi ${dateLabel ?? 'demain'}`}
    </Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Heading style={s.h1}>Audits Qualiopi de demain</Heading>
        <Text style={s.text}>
          {audits.length === 0
            ? `Aucun audit n'est inscrit au calendrier Qualiopi pour ${dateLabel ?? 'demain'}.`
            : `${audits.length} audit(s) inscrit(s) au calendrier Qualiopi pour ${dateLabel ?? 'demain'} :`}
        </Text>
        {audits.map((a, i) => (
          <Section key={i} style={s.card}>
            <Text style={{ ...s.value, fontSize: '17px' }}>{a.organisme}</Text>
            <Row label="Périmètre" value={a.perimetre} />
            <Row label="Type d'audit" value={a.typeAudit} />
            <Row label="Certificateur" value={a.certificateur} />
            <Row label="Auditeur" value={a.auditeur} />
            <Row label="Statut au calendrier" value={a.statut} />
            <Row label="Dates" value={a.periode} />
            <Row label="Observation" value={a.observation} />
          </Section>
        ))}
        {appUrl && (
          <Section style={{ textAlign: 'center', marginTop: 24 }}>
            <Button href={`${appUrl}/admin/calendrier-qualiopi`} style={s.button}>Ouvrir le calendrier Qualiopi</Button>
          </Section>
        )}
        <Hr style={s.hr} />
        <Text style={s.footer}>IZISuivis — envoi automatique chaque soir à 18 h</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const n = (d.audits ?? []).length
    return n === 0
      ? `IZISuivis — Aucun audit Qualiopi ${d.dateLabel ?? 'demain'}`
      : `IZISuivis — ${n} audit(s) Qualiopi ${d.dateLabel ?? 'demain'}`
  },
  displayName: 'Équipe — Audits Qualiopi du lendemain',
  previewData: {
    dateLabel: 'demain vendredi 27 novembre 2026',
    audits: [
      {
        organisme: 'OF Démo',
        perimetre: 'AF, CFA',
        typeAudit: 'Audit de surveillance',
        certificateur: 'BCI',
        auditeur: 'Emma',
        statut: 'Planifié',
      },
    ],
  },
} satisfies TemplateEntry
