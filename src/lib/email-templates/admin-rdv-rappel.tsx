import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Button, Hr } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { styles as s } from './_shared'

interface Props {
  clientName?: string
  clientEmail?: string
  rdvType?: string
  dateLabel?: string
  delayLabel?: string
  paymentUrl?: string
  appUrl?: string
}

const Email = ({ clientName, clientEmail, rdvType, dateLabel, delayLabel, paymentUrl, appUrl }: Props) => (
  <Html lang="fr">
    <Head />
    <Preview>Rappel : rendez-vous {delayLabel || 'à venir'}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Heading style={s.h1}>Rendez-vous {delayLabel || 'à venir'}</Heading>
        <Section style={s.card}>
          <Text style={s.label}>Client</Text>
          <Text style={s.value}>{clientName || 'Client'}{clientEmail ? ` — ${clientEmail}` : ''}</Text>
          {rdvType && (<><Text style={s.label}>Rendez-vous</Text><Text style={s.value}>{rdvType}</Text></>)}
          <Text style={s.label}>Date</Text>
          <Text style={s.value}>{dateLabel || '—'}</Text>
          <Text style={s.label}>Lien de paiement</Text>
          <Text style={s.value}>{paymentUrl ? 'Envoyé au client' : 'Aucun'}</Text>
        </Section>
        {appUrl && (
          <Section style={{ textAlign: 'center', marginTop: 24 }}>
            <Button href={`${appUrl}/admin/rendez-vous`} style={s.button}>Voir les rendez-vous</Button>
          </Section>
        )}
        <Hr style={s.hr} />
        <Text style={s.footer}>IZISuivis — rappel automatique</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Rappel : rendez-vous ${d.delayLabel || 'à venir'}${d.clientName ? ` avec ${d.clientName}` : ''}`,
  displayName: 'Admin — Rappel rendez-vous',
  to: 'izibusinessnadine@gmail.com',
  previewData: { clientName: 'Marie Dupont', clientEmail: 'marie@example.com', rdvType: 'Qualiopi', dateLabel: 'lundi 7 décembre à 10:00', delayLabel: 'demain' },
} satisfies TemplateEntry
