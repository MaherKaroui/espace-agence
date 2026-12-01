import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text, Section, Button, Hr } from '@react-email/components'
import type { TemplateEntry } from './registry'
import { styles as s } from './_shared'

type Statut = 'en_attente' | 'confirme' | 'refuse' | 'annule' | 'replanifie' | 'paiement'

interface Props {
  statut?: Statut
  prenom?: string
  rdvType?: string
  dateLabel?: string
  paymentUrl?: string
  bookingUrl?: string
}

const TITRES: Record<Statut, string> = {
  en_attente: 'Demande de rendez-vous reçue',
  confirme: 'Rendez-vous confirmé',
  refuse: 'Rendez-vous non retenu',
  annule: 'Rendez-vous annulé',
  replanifie: 'Rendez-vous déplacé',
  paiement: 'Lien de paiement de votre rendez-vous',
}

const Email = ({ statut = 'en_attente', prenom, rdvType, dateLabel, paymentUrl, bookingUrl }: Props) => (
  <Html lang="fr">
    <Head />
    <Preview>{TITRES[statut]}</Preview>
    <Body style={s.main}>
      <Container style={s.container}>
        <Heading style={s.h1}>{TITRES[statut]}</Heading>
        <Text style={s.text}>Bonjour {prenom || ''},</Text>
        {statut === 'en_attente' && (
          <Text style={s.text}>Nous avons bien reçu votre demande. Vous recevrez un e-mail dès qu'elle sera validée.</Text>
        )}
        {(statut === 'confirme' || statut === 'paiement') && (
          <Text style={s.success}>Votre rendez-vous est confirmé.</Text>
        )}
        {statut === 'replanifie' && (
          <Text style={s.text}>Votre rendez-vous a été déplacé au créneau ci-dessous.</Text>
        )}
        {statut === 'refuse' && (
          <Text style={s.warning}>Ce créneau n'a pas pu être retenu. Merci d'en choisir un autre.</Text>
        )}
        {statut === 'annule' && (
          <Text style={s.warning}>Votre rendez-vous a été annulé.</Text>
        )}
        <Section style={s.card}>
          {rdvType && (<><Text style={s.label}>Rendez-vous</Text><Text style={s.value}>{rdvType}</Text></>)}
          <Text style={s.label}>Date</Text>
          <Text style={s.value}>{dateLabel || '—'}</Text>
        </Section>
        {paymentUrl && statut !== 'refuse' && statut !== 'annule' && statut !== 'en_attente' && (
          <>
            <Text style={s.callout}>Merci de régler votre rendez-vous avant la date prévue.</Text>
            <Section style={{ textAlign: 'center', marginTop: 16 }}>
              <Button href={paymentUrl} style={s.button}>Payer mon rendez-vous</Button>
            </Section>
          </>
        )}
        {bookingUrl && (statut === 'refuse' || statut === 'annule') && (
          <Section style={{ textAlign: 'center', marginTop: 16 }}>
            <Button href={bookingUrl} style={s.button}>Choisir un autre créneau</Button>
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
  subject: (d: Record<string, any>) => TITRES[(d.statut as Statut) || 'en_attente'] ?? 'Votre rendez-vous',
  displayName: 'Client — Rendez-vous (reçu, confirmé, refusé, paiement)',
  previewData: { statut: 'confirme', prenom: 'Marie', rdvType: 'Qualiopi', dateLabel: 'lundi 7 décembre 2026 à 10:00', paymentUrl: 'https://buy.stripe.com/test' },
} satisfies TemplateEntry
