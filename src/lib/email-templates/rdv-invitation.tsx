import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Button, Hr } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { styles as s } from './_shared'

interface Props {
  prenom?: string
  bookingUrl?: string
}

const Email = ({ prenom, bookingUrl }: Props) => (
  <Html lang="fr">
    <Head />
    <Preview>Prenez rendez-vous en ligne</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Heading style={s.h1}>Prenez rendez-vous</Heading>
        <Text style={s.text}>Bonjour {prenom || ''},</Text>
        <Text style={s.text}>
          Choisissez le type de rendez-vous et le créneau qui vous conviennent. Vous recevrez la confirmation par e-mail.
        </Text>
        {bookingUrl && (
          <Section style={{ textAlign: 'center', marginTop: 24 }}>
            <Button href={bookingUrl} style={s.button}>Prendre rendez-vous</Button>
          </Section>
        )}
        <Hr style={s.hr} />
        <Text style={s.footer}>IZI Business</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Prenez rendez-vous avec IZI Business',
  displayName: 'Invitation — Lien de prise de rendez-vous',
  previewData: { prenom: 'Marie', bookingUrl: 'https://izisuivis.com/rdv' },
} satisfies TemplateEntry
