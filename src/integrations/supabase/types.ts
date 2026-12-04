export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      agency_task_assignees: {
        Row: {
          added_at: string
          added_by: string | null
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          added_by?: string | null
          task_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          added_by?: string | null
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_task_assignees_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agency_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_task_attachments: {
        Row: {
          created_at: string
          file_size: number | null
          filename: string
          id: string
          mime_type: string | null
          storage_path: string
          task_id: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_size?: number | null
          filename: string
          id?: string
          mime_type?: string | null
          storage_path: string
          task_id: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          file_size?: number | null
          filename?: string
          id?: string
          mime_type?: string | null
          storage_path?: string
          task_id?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agency_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_task_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agency_task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agency_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      agency_tasks: {
        Row: {
          archived_at: string | null
          assigned_to: string | null
          attachment_name: string | null
          attachment_path: string | null
          auto: boolean
          client_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          dossier_id: string | null
          due_date: string | null
          id: string
          internal_comment: string | null
          pole_id: string | null
          priority: Database["public"]["Enums"]["agency_task_priority"]
          status: Database["public"]["Enums"]["agency_task_status"]
          task_type: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          assigned_to?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          auto?: boolean
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          dossier_id?: string | null
          due_date?: string | null
          id?: string
          internal_comment?: string | null
          pole_id?: string | null
          priority?: Database["public"]["Enums"]["agency_task_priority"]
          status?: Database["public"]["Enums"]["agency_task_status"]
          task_type?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          assigned_to?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          auto?: boolean
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          dossier_id?: string | null
          due_date?: string | null
          id?: string
          internal_comment?: string | null
          pole_id?: string | null
          priority?: Database["public"]["Enums"]["agency_task_priority"]
          status?: Database["public"]["Enums"]["agency_task_status"]
          task_type?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agency_tasks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agency_tasks_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agency_tasks_pole_id_fkey"
            columns: ["pole_id"]
            isOneToOne: false
            referencedRelation: "poles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_reports: {
        Row: {
          created_at: string
          diagnostic: string | null
          health_score: number
          id: string
          problems: NonNullable<Json>
          report_date: string
          stats: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diagnostic?: string | null
          health_score?: number
          id?: string
          problems?: NonNullable<Json>
          report_date?: string
          stats?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          diagnostic?: string | null
          health_score?: number
          id?: string
          problems?: NonNullable<Json>
          report_date?: string
          stats?: NonNullable<Json>
        }
        Relationships: []
      }
      ai_suggestions: {
        Row: {
          action: string | null
          created_at: string
          id: string
          impact: string | null
          priorite: string
          report_id: string | null
          statut: string
          titre: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          id?: string
          impact?: string | null
          priorite?: string
          report_id?: string | null
          statut?: string
          titre: string
        }
        Update: {
          action?: string | null
          created_at?: string
          id?: string
          impact?: string | null
          priorite?: string
          report_id?: string | null
          statut?: string
          titre?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_suggestions_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "ai_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      app_errors: {
        Row: {
          created_at: string
          gravite: string
          id: string
          message: string
          metadata: NonNullable<Json>
          navigateur: string | null
          stack: string | null
          statut: string
          type: string
          url_page: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gravite?: string
          id?: string
          message: string
          metadata?: NonNullable<Json>
          navigateur?: string | null
          stack?: string | null
          statut?: string
          type: string
          url_page?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          gravite?: string
          id?: string
          message?: string
          metadata?: NonNullable<Json>
          navigateur?: string | null
          stack?: string | null
          statut?: string
          type?: string
          url_page?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      app_user_connections: {
        Row: {
          connection_key_ciphertext: string
          connector_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_key_ciphertext: string
          connector_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connection_key_ciphertext?: string
          connector_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip: string | null
          metadata: NonNullable<Json>
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          metadata?: NonNullable<Json>
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip?: string | null
          metadata?: NonNullable<Json>
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      client_acces: {
        Row: {
          client_id: string | null
          created_at: string
          created_by: string | null
          dossier_id: string | null
          id: string
          identifiant: string | null
          libelle: string
          manual_locked: boolean
          notes: string | null
          organisme: string | null
          plateforme: string | null
          secret_ciphertext: string | null
          slack_channel: string | null
          slack_message_ts: string | null
          source: string
          telephone: string | null
          updated_at: string
          updated_by: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          id?: string
          identifiant?: string | null
          libelle: string
          manual_locked?: boolean
          notes?: string | null
          organisme?: string | null
          plateforme?: string | null
          secret_ciphertext?: string | null
          slack_channel?: string | null
          slack_message_ts?: string | null
          source?: string
          telephone?: string | null
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          id?: string
          identifiant?: string | null
          libelle?: string
          manual_locked?: boolean
          notes?: string | null
          organisme?: string | null
          plateforme?: string | null
          secret_ciphertext?: string | null
          slack_channel?: string | null
          slack_message_ts?: string | null
          source?: string
          telephone?: string | null
          updated_at?: string
          updated_by?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_acces_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_acces_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      client_acces_slack_settings: {
        Row: {
          channels: NonNullable<Json>
          id: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          channels?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          channels?: NonNullable<Json>
          id?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      client_ephemeral_settings: {
        Row: {
          client_id: string
          ephemeral_duration_seconds: number | null
          ephemeral_enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          client_id: string
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          client_id?: string
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      client_notes: {
        Row: {
          author_id: string
          client_id: string
          contenu: string
          created_at: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          client_id: string
          contenu: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          client_id?: string
          contenu?: string
          created_at?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_prestations: {
        Row: {
          author_id: string
          client_id: string
          created_at: string
          date_realisation: string
          detail: string | null
          dossier_id: string | null
          id: string
          libelle: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          client_id: string
          created_at?: string
          date_realisation?: string
          detail?: string | null
          dossier_id?: string | null
          id?: string
          libelle: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          client_id?: string
          created_at?: string
          date_realisation?: string
          detail?: string | null
          dossier_id?: string | null
          id?: string
          libelle?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_prestations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_prestations_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      consents: {
        Row: {
          accepted_at: string
          document_type: string
          id: string
          ip: string | null
          user_agent: string | null
          user_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          document_type: string
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          document_type?: string
          id?: string
          ip?: string | null
          user_agent?: string | null
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      conversation_members: {
        Row: {
          added_at: string
          conversation_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          conversation_id: string
          role?: string
          user_id: string
        }
        Update: {
          added_at?: string
          conversation_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          created_by: string
          ephemeral_duration_seconds: number | null
          ephemeral_enabled: boolean
          ephemeral_members_can_edit: boolean
          id: string
          parent_id: string | null
          titre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          ephemeral_members_can_edit?: boolean
          id?: string
          parent_id?: string | null
          titre: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          ephemeral_members_can_edit?: boolean
          id?: string
          parent_id?: string | null
          titre?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_direction_reports: {
        Row: {
          actions_count: number
          active_users_count: number
          client_reports_json: NonNullable<Json>
          created_at: string
          documents_count: number
          dossiers_modified_count: number
          generated_by: string | null
          hourly_activity_json: NonNullable<Json>
          id: string
          messages_count: number
          pole_reports_json: NonNullable<Json>
          relances_count: number
          report_date: string
          summary_json: NonNullable<Json>
          updated_at: string
          user_reports_json: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actions_count?: number
          active_users_count?: number
          client_reports_json?: NonNullable<Json>
          created_at?: string
          documents_count?: number
          dossiers_modified_count?: number
          generated_by?: string | null
          hourly_activity_json?: NonNullable<Json>
          id?: string
          messages_count?: number
          pole_reports_json?: NonNullable<Json>
          relances_count?: number
          report_date: string
          summary_json?: NonNullable<Json>
          updated_at?: string
          user_reports_json?: NonNullable<Json>
        }
        Update: {
          actions_count?: number
          active_users_count?: number
          client_reports_json?: NonNullable<Json>
          created_at?: string
          documents_count?: number
          dossiers_modified_count?: number
          generated_by?: string | null
          hourly_activity_json?: NonNullable<Json>
          id?: string
          messages_count?: number
          pole_reports_json?: NonNullable<Json>
          relances_count?: number
          report_date?: string
          summary_json?: NonNullable<Json>
          updated_at?: string
          user_reports_json?: NonNullable<Json>
        }
        Relationships: []
      }
      data_anomalies: {
        Row: {
          check_date: string
          count: number
          created_at: string
          details: NonNullable<Json>
          gravite: string
          id: string
          kind: string
          label: string
        }
        ComputedFields: never
        Insert: {
          check_date?: string
          count?: number
          created_at?: string
          details?: NonNullable<Json>
          gravite?: string
          id?: string
          kind: string
          label: string
        }
        Update: {
          check_date?: string
          count?: number
          created_at?: string
          details?: NonNullable<Json>
          gravite?: string
          id?: string
          kind?: string
          label?: string
        }
        Relationships: []
      }
      deletion_requests: {
        Row: {
          admin_notes: string | null
          id: string
          processed_at: string | null
          processed_by: string | null
          reason: string | null
          requested_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          id?: string
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          requested_at?: string
          status?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          id?: string
          processed_at?: string | null
          processed_by?: string | null
          reason?: string | null
          requested_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      demande_pieces_modeles: {
        Row: {
          actif: boolean
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          created_at: string
          id: string
          libelle: string
          motif: string | null
          obligatoire: boolean
          ordre: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          created_at?: string
          id?: string
          libelle: string
          motif?: string | null
          obligatoire?: boolean
          ordre?: number
          updated_at?: string
        }
        Update: {
          actif?: boolean
          categorie?: Database["public"]["Enums"]["dossier_categorie"]
          created_at?: string
          id?: string
          libelle?: string
          motif?: string | null
          obligatoire?: boolean
          ordre?: number
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          created_at: string
          detected_at: string | null
          detected_type: string | null
          detection_confidence: number | null
          dossier_id: string
          duration_seconds: number | null
          from_agence: boolean
          id: string
          mime_type: string | null
          nom: string
          storage_path: string | null
          taille: number | null
          thumbnail_path: string | null
          uploader_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detected_at?: string | null
          detected_type?: string | null
          detection_confidence?: number | null
          dossier_id: string
          duration_seconds?: number | null
          from_agence?: boolean
          id?: string
          mime_type?: string | null
          nom: string
          storage_path?: string | null
          taille?: number | null
          thumbnail_path?: string | null
          uploader_id: string
        }
        Update: {
          created_at?: string
          detected_at?: string | null
          detected_type?: string | null
          detection_confidence?: number | null
          dossier_id?: string
          duration_seconds?: number | null
          from_agence?: boolean
          id?: string
          mime_type?: string | null
          nom?: string
          storage_path?: string | null
          taille?: number | null
          thumbnail_path?: string | null
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_assignments: {
        Row: {
          active: boolean
          assigned_at: string
          assigned_by: string | null
          created_at: string
          dossier_id: string
          id: string
          revoked_at: string | null
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          dossier_id: string
          id?: string
          revoked_at?: string | null
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          assigned_at?: string
          assigned_by?: string | null
          created_at?: string
          dossier_id?: string
          id?: string
          revoked_at?: string | null
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_assignments_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      dossiers: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          avancement: number
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          client_id: string
          commentaire_agence: string | null
          created_at: string
          created_by: string | null
          description: string | null
          has_stagiaires: boolean
          id: string
          juridique_type: string | null
          last_relance_at: string | null
          nb_formateurs: number | null
          nb_formations: number | null
          nb_stagiaires: number | null
          organisme_email: string | null
          organisme_nom: string | null
          organisme_telephone: string | null
          pole_id: string
          prochaine_action: string | null
          qualiopi_audit_type: string | null
          qualiopi_scopes: string[]
          responsable_id: string | null
          site_web: string | null
          stagiaires: NonNullable<Json>
          statut: Database["public"]["Enums"]["dossier_statut"]
          titre: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          avancement?: number
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          client_id: string
          commentaire_agence?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          has_stagiaires?: boolean
          id?: string
          juridique_type?: string | null
          last_relance_at?: string | null
          nb_formateurs?: number | null
          nb_formations?: number | null
          nb_stagiaires?: number | null
          organisme_email?: string | null
          organisme_nom?: string | null
          organisme_telephone?: string | null
          pole_id: string
          prochaine_action?: string | null
          qualiopi_audit_type?: string | null
          qualiopi_scopes?: string[]
          responsable_id?: string | null
          site_web?: string | null
          stagiaires?: NonNullable<Json>
          statut?: Database["public"]["Enums"]["dossier_statut"]
          titre: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          avancement?: number
          categorie?: Database["public"]["Enums"]["dossier_categorie"]
          client_id?: string
          commentaire_agence?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          has_stagiaires?: boolean
          id?: string
          juridique_type?: string | null
          last_relance_at?: string | null
          nb_formateurs?: number | null
          nb_formations?: number | null
          nb_stagiaires?: number | null
          organisme_email?: string | null
          organisme_nom?: string | null
          organisme_telephone?: string | null
          pole_id?: string
          prochaine_action?: string | null
          qualiopi_audit_type?: string | null
          qualiopi_scopes?: string[]
          responsable_id?: string | null
          site_web?: string | null
          stagiaires?: NonNullable<Json>
          statut?: Database["public"]["Enums"]["dossier_statut"]
          titre?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dossiers_pole_id_fkey"
            columns: ["pole_id"]
            isOneToOne: false
            referencedRelation: "poles"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_settings: {
        Row: {
          admin_email: string
          disabled_templates: string[]
          id: number
          report_recipients: string[]
          supervision_recipients: string[]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          admin_email?: string
          disabled_templates?: string[]
          id?: number
          report_recipients?: string[]
          supervision_recipients?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          admin_email?: string
          disabled_templates?: string[]
          id?: number
          report_recipients?: string[]
          supervision_recipients?: string[]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      group_message_reads: {
        Row: {
          message_id: string
          read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          message_id: string
          read_at?: string
          user_id: string
        }
        Update: {
          message_id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_message_reads_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "group_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          attachment_mime: string | null
          attachment_name: string | null
          attachment_path: string | null
          content: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          edited_at: string | null
          edited_by: string | null
          expires_at: string | null
          id: string
          is_system: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          content?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          edited_by?: string | null
          expires_at?: string | null
          id?: string
          is_system?: boolean
          sender_id: string
        }
        Update: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          content?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          edited_by?: string | null
          expires_at?: string | null
          id?: string
          is_system?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      health_checks: {
        Row: {
          created_at: string
          error_message: string | null
          http_status: number | null
          id: string
          is_up: boolean
          pages: NonNullable<Json>
          response_time_ms: number | null
          ssl_expires_at: string | null
          ssl_valid: boolean | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          http_status?: number | null
          id?: string
          is_up?: boolean
          pages?: NonNullable<Json>
          response_time_ms?: number | null
          ssl_expires_at?: string | null
          ssl_valid?: boolean | null
          url: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          http_status?: number | null
          id?: string
          is_up?: boolean
          pages?: NonNullable<Json>
          response_time_ms?: number | null
          ssl_expires_at?: string | null
          ssl_valid?: boolean | null
          url?: string
        }
        Relationships: []
      }
      internal_conversation_members: {
        Row: {
          added_at: string
          conversation_id: string
          favorite: boolean
          last_read_at: string | null
          muted: boolean
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          conversation_id: string
          favorite?: boolean
          last_read_at?: string | null
          muted?: boolean
          role?: string
          user_id: string
        }
        Update: {
          added_at?: string
          conversation_id?: string
          favorite?: boolean
          last_read_at?: string | null
          muted?: boolean
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_conversation_members_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "internal_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_conversations: {
        Row: {
          admin_only_posting: boolean
          archived_at: string | null
          client_id: string | null
          created_at: string
          created_by: string
          description: string | null
          dossier_id: string | null
          ephemeral_duration_seconds: number | null
          ephemeral_enabled: boolean
          ephemeral_members_can_edit: boolean
          id: string
          is_group: boolean
          is_private: boolean
          pole_id: string | null
          task_id: string | null
          titre: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_only_posting?: boolean
          archived_at?: string | null
          client_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          dossier_id?: string | null
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          ephemeral_members_can_edit?: boolean
          id?: string
          is_group?: boolean
          is_private?: boolean
          pole_id?: string | null
          task_id?: string | null
          titre?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          admin_only_posting?: boolean
          archived_at?: string | null
          client_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          dossier_id?: string | null
          ephemeral_duration_seconds?: number | null
          ephemeral_enabled?: boolean
          ephemeral_members_can_edit?: boolean
          id?: string
          is_group?: boolean
          is_private?: boolean
          pole_id?: string | null
          task_id?: string | null
          titre?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_conversations_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_conversations_pole_id_fkey"
            columns: ["pole_id"]
            isOneToOne: false
            referencedRelation: "poles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_conversations_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "agency_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "internal_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_messages: {
        Row: {
          attachment_mime: string | null
          attachment_name: string | null
          attachment_path: string | null
          content: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          edited_at: string | null
          expires_at: string | null
          id: string
          is_system: boolean
          mentions_entities: NonNullable<Json>
          mentions_users: string[]
          parent_message_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          content?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          expires_at?: string | null
          id?: string
          is_system?: boolean
          mentions_entities?: NonNullable<Json>
          mentions_users?: string[]
          parent_message_id?: string | null
          sender_id: string
        }
        Update: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          content?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          expires_at?: string | null
          id?: string
          is_system?: boolean
          mentions_entities?: NonNullable<Json>
          mentions_users?: string[]
          parent_message_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "internal_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "internal_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "internal_messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "internal_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_deletion_log: {
        Row: {
          client_id: string
          content_hash: string
          content_length: number | null
          deleted_at: string
          deleted_by: string
          deleted_message_id: string
          id: string
          original_author_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          content_hash: string
          content_length?: number | null
          deleted_at?: string
          deleted_by: string
          deleted_message_id: string
          id?: string
          original_author_id: string
        }
        Update: {
          client_id?: string
          content_hash?: string
          content_length?: number | null
          deleted_at?: string
          deleted_by?: string
          deleted_message_id?: string
          id?: string
          original_author_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          attachment_mime: string | null
          attachment_name: string | null
          attachment_path: string | null
          client_id: string
          content: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          edited_at: string | null
          edited_by: string | null
          expires_at: string | null
          from_agence: boolean
          id: string
          is_system: boolean
          read_at: string | null
          read_by: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          client_id: string
          content?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          edited_by?: string | null
          expires_at?: string | null
          from_agence?: boolean
          id?: string
          is_system?: boolean
          read_at?: string | null
          read_by?: string | null
          sender_id: string
        }
        Update: {
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          client_id?: string
          content?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          edited_at?: string | null
          edited_by?: string | null
          expires_at?: string | null
          from_agence?: boolean
          id?: string
          is_system?: boolean
          read_at?: string | null
          read_by?: string | null
          sender_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          enabled: boolean
          event_type: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          event_type: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          event_type?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_reminders_sent: {
        Row: {
          entity_id: string
          kind: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          entity_id: string
          kind: string
          sent_at?: string
        }
        Update: {
          entity_id?: string
          kind?: string
          sent_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          link: string | null
          message: string | null
          read_at: string | null
          titre: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read_at?: string | null
          titre: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          link?: string | null
          message?: string | null
          read_at?: string | null
          titre?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: []
      }
      pc_documents: {
        Row: {
          created_at: string
          created_by: string | null
          current_fichier_id: string | null
          date_emission: string | null
          date_peremption: string | null
          dossier_id: string
          etapes: string[]
          id: string
          nom: string
          piece_type_id: string | null
          rappel_reporte_jusqua: string | null
          updated_at: string
          validite_jours: number | null
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          current_fichier_id?: string | null
          date_emission?: string | null
          date_peremption?: never
          dossier_id: string
          etapes?: string[]
          id?: string
          nom: string
          piece_type_id?: string | null
          rappel_reporte_jusqua?: string | null
          updated_at?: string
          validite_jours?: number | null
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          current_fichier_id?: string | null
          date_emission?: string | null
          date_peremption?: never
          dossier_id?: string
          etapes?: string[]
          id?: string
          nom?: string
          piece_type_id?: string | null
          rappel_reporte_jusqua?: string | null
          updated_at?: string
          validite_jours?: number | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "pc_documents_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_documents_piece_type_id_fkey"
            columns: ["piece_type_id"]
            isOneToOne: false
            referencedRelation: "pc_piece_types"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_dossiers: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          certificateur: string | null
          code_rs: string | null
          created_at: string
          created_by: string
          date_cible: string | null
          id: string
          notes: string | null
          organisme: string | null
          parent_id: string | null
          responsable_id: string
          titre: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          certificateur?: string | null
          code_rs?: string | null
          created_at?: string
          created_by?: string
          date_cible?: string | null
          id?: string
          notes?: string | null
          organisme?: string | null
          parent_id?: string | null
          responsable_id: string
          titre: string
          type: string
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          certificateur?: string | null
          code_rs?: string | null
          created_at?: string
          created_by?: string
          date_cible?: string | null
          id?: string
          notes?: string | null
          organisme?: string | null
          parent_id?: string | null
          responsable_id?: string
          titre?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pc_dossiers_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_dossiers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_dossiers_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_dossiers_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_etape_modeles: {
        Row: {
          a_saisir: string | null
          actif: boolean
          bloque_si_piece_perimee: boolean
          checklist: string[]
          collecte_pieces: boolean
          created_at: string
          dossier_type: string
          email_actif: boolean
          en_cours_max_jours: number | null
          event_kind: string | null
          id: string
          intitule: string
          lien_expiration: boolean
          ordre: number
          relance_jours: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          a_saisir?: string | null
          actif?: boolean
          bloque_si_piece_perimee?: boolean
          checklist?: string[]
          collecte_pieces?: boolean
          created_at?: string
          dossier_type: string
          email_actif?: boolean
          en_cours_max_jours?: number | null
          event_kind?: string | null
          id?: string
          intitule: string
          lien_expiration?: boolean
          ordre: number
          relance_jours?: number | null
          updated_at?: string
        }
        Update: {
          a_saisir?: string | null
          actif?: boolean
          bloque_si_piece_perimee?: boolean
          checklist?: string[]
          collecte_pieces?: boolean
          created_at?: string
          dossier_type?: string
          email_actif?: boolean
          en_cours_max_jours?: number | null
          event_kind?: string | null
          id?: string
          intitule?: string
          lien_expiration?: boolean
          ordre?: number
          relance_jours?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      pc_etapes: {
        Row: {
          a_saisir: string | null
          bloque_si_piece_perimee: boolean
          checklist: NonNullable<Json>
          collecte_pieces: boolean
          created_at: string
          date_debut: string | null
          date_echeance: string | null
          date_limite_recours: string | null
          date_realisation: string | null
          dossier_id: string
          email_actif: boolean
          en_cours_max_jours: number | null
          envoye_at: string | null
          event_at: string | null
          event_kind: string | null
          force_motif: string | null
          force_par: string | null
          groupe: string
          id: string
          intitule: string
          lien_expiration: boolean
          lien_expire_at: string | null
          motif_refus: string | null
          notes: string | null
          ordre: number
          rappel_reporte_jusqua: string | null
          relance_jours: number | null
          remplacee: boolean
          responsable_id: string | null
          statut: string
          statut_change_at: string
          tentative: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          a_saisir?: string | null
          bloque_si_piece_perimee?: boolean
          checklist?: NonNullable<Json>
          collecte_pieces?: boolean
          created_at?: string
          date_debut?: string | null
          date_echeance?: string | null
          date_limite_recours?: string | null
          date_realisation?: string | null
          dossier_id: string
          email_actif?: boolean
          en_cours_max_jours?: number | null
          envoye_at?: string | null
          event_at?: string | null
          event_kind?: string | null
          force_motif?: string | null
          force_par?: string | null
          groupe?: string
          id?: string
          intitule: string
          lien_expiration?: boolean
          lien_expire_at?: string | null
          motif_refus?: string | null
          notes?: string | null
          ordre: number
          rappel_reporte_jusqua?: string | null
          relance_jours?: number | null
          remplacee?: boolean
          responsable_id?: string | null
          statut?: string
          statut_change_at?: string
          tentative?: number
          updated_at?: string
        }
        Update: {
          a_saisir?: string | null
          bloque_si_piece_perimee?: boolean
          checklist?: NonNullable<Json>
          collecte_pieces?: boolean
          created_at?: string
          date_debut?: string | null
          date_echeance?: string | null
          date_limite_recours?: string | null
          date_realisation?: string | null
          dossier_id?: string
          email_actif?: boolean
          en_cours_max_jours?: number | null
          envoye_at?: string | null
          event_at?: string | null
          event_kind?: string | null
          force_motif?: string | null
          force_par?: string | null
          groupe?: string
          id?: string
          intitule?: string
          lien_expiration?: boolean
          lien_expire_at?: string | null
          motif_refus?: string | null
          notes?: string | null
          ordre?: number
          rappel_reporte_jusqua?: string | null
          relance_jours?: number | null
          remplacee?: boolean
          responsable_id?: string | null
          statut?: string
          statut_change_at?: string
          tentative?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pc_etapes_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_etapes_force_par_fkey"
            columns: ["force_par"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_etapes_responsable_id_fkey"
            columns: ["responsable_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_evenements: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          dossier_id: string
          etape_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          dossier_id: string
          etape_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          dossier_id?: string
          etape_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pc_evenements_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_fichiers: {
        Row: {
          created_at: string
          date_emission: string | null
          document_id: string | null
          dossier_id: string
          etape_id: string | null
          file_size: number | null
          filename: string
          id: string
          mime_type: string | null
          storage_path: string
          uploaded_by: string | null
          version: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_emission?: string | null
          document_id?: string | null
          dossier_id: string
          etape_id?: string | null
          file_size?: number | null
          filename: string
          id?: string
          mime_type?: string | null
          storage_path: string
          uploaded_by?: string | null
          version?: number | null
        }
        Update: {
          created_at?: string
          date_emission?: string | null
          document_id?: string | null
          dossier_id?: string
          etape_id?: string | null
          file_size?: number | null
          filename?: string
          id?: string
          mime_type?: string | null
          storage_path?: string
          uploaded_by?: string | null
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pc_fichiers_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "pc_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_fichiers_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_fichiers_etape_id_fkey"
            columns: ["etape_id"]
            isOneToOne: false
            referencedRelation: "pc_etapes"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_membres: {
        Row: {
          added_by: string | null
          created_at: string
          dossier_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          dossier_id: string
          role?: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          dossier_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pc_membres_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "pc_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pc_membres_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_piece_types: {
        Row: {
          actif: boolean
          aide: string | null
          code: string
          created_at: string
          dossier_types: string[]
          id: string
          libelle: string
          obligatoire: boolean
          ordre: number
          updated_at: string
          validite_jours: number | null
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          aide?: string | null
          code: string
          created_at?: string
          dossier_types?: string[]
          id?: string
          libelle: string
          obligatoire?: boolean
          ordre?: number
          updated_at?: string
          validite_jours?: number | null
        }
        Update: {
          actif?: boolean
          aide?: string | null
          code?: string
          created_at?: string
          dossier_types?: string[]
          id?: string
          libelle?: string
          obligatoire?: boolean
          ordre?: number
          updated_at?: string
          validite_jours?: number | null
        }
        Relationships: []
      }
      pc_rappels_envoyes: {
        Row: {
          cle: string
          entity_id: string
          kind: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          cle?: string
          entity_id: string
          kind: string
          sent_at?: string
        }
        Update: {
          cle?: string
          entity_id?: string
          kind?: string
          sent_at?: string
        }
        Relationships: []
      }
      pole_members: {
        Row: {
          created_at: string
          id: string
          pole_id: string
          role: Database["public"]["Enums"]["pole_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          pole_id: string
          role?: Database["public"]["Enums"]["pole_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          pole_id?: string
          role?: Database["public"]["Enums"]["pole_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pole_members_pole_id_fkey"
            columns: ["pole_id"]
            isOneToOne: false
            referencedRelation: "poles"
            referencedColumns: ["id"]
          },
        ]
      }
      poles: {
        Row: {
          actif: boolean
          code: string
          couleur: string
          created_at: string
          description: string | null
          id: string
          nom: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          code: string
          couleur?: string
          created_at?: string
          description?: string | null
          id?: string
          nom: string
          updated_at?: string
        }
        Update: {
          actif?: boolean
          code?: string
          couleur?: string
          created_at?: string
          description?: string | null
          id?: string
          nom?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          archive_reason: string | null
          archived_at: string | null
          archived_by: string | null
          avatar_url: string | null
          created_at: string
          email: string
          entreprise: string | null
          id: string
          nom: string
          prenom: string
          telephone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          avatar_url?: string | null
          created_at?: string
          email: string
          entreprise?: string | null
          id: string
          nom?: string
          prenom?: string
          telephone?: string | null
          updated_at?: string
        }
        Update: {
          archive_reason?: string | null
          archived_at?: string | null
          archived_by?: string | null
          avatar_url?: string | null
          created_at?: string
          email?: string
          entreprise?: string | null
          id?: string
          nom?: string
          prenom?: string
          telephone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_delivery_logs: {
        Row: {
          created_at: string
          endpoint_hash: string | null
          endpoint_host: string | null
          error_message: string | null
          http_status: number | null
          id: string
          notification_id: string
          sent_at: string
          status: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint_hash?: string | null
          endpoint_host?: string | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          notification_id: string
          sent_at?: string
          status?: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint_hash?: string | null
          endpoint_host?: string | null
          error_message?: string | null
          http_status?: number | null
          id?: string
          notification_id?: string
          sent_at?: string
          status?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_used_at: string | null
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_used_at?: string | null
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_used_at?: string | null
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qualiopi_calendar_events: {
        Row: {
          audit_date: string | null
          audit_date_end: string | null
          auditor_name: string | null
          auditor_user_id: string | null
          certificate_status: string | null
          certifier_name: string | null
          certifier_organization: string | null
          certifier_user_id: string | null
          color_manual: boolean
          color_tag: string | null
          created_at: string
          created_by: string | null
          dossier_id: string | null
          formation: string | null
          id: string
          notes_suivi: string | null
          observation: string | null
          organism_name: string
          status: Database["public"]["Enums"]["qualiopi_event_status"]
          tuteur: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          audit_date?: string | null
          audit_date_end?: string | null
          auditor_name?: string | null
          auditor_user_id?: string | null
          certificate_status?: string | null
          certifier_name?: string | null
          certifier_organization?: string | null
          certifier_user_id?: string | null
          color_manual?: boolean
          color_tag?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          formation?: string | null
          id?: string
          notes_suivi?: string | null
          observation?: string | null
          organism_name: string
          status?: Database["public"]["Enums"]["qualiopi_event_status"]
          tuteur?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          audit_date?: string | null
          audit_date_end?: string | null
          auditor_name?: string | null
          auditor_user_id?: string | null
          certificate_status?: string | null
          certifier_name?: string | null
          certifier_organization?: string | null
          certifier_user_id?: string | null
          color_manual?: boolean
          color_tag?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          formation?: string | null
          id?: string
          notes_suivi?: string | null
          observation?: string | null
          organism_name?: string
          status?: Database["public"]["Enums"]["qualiopi_event_status"]
          tuteur?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_calendar_events_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      qualiopi_criteria: {
        Row: {
          created_at: string
          description: string | null
          id: number
          titre: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id: number
          titre: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: number
          titre?: string
        }
        Relationships: []
      }
      qualiopi_indicators: {
        Row: {
          created_at: string
          criterion_id: number
          description: string | null
          id: number
          libelle_court: string
          numero: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criterion_id: number
          description?: string | null
          id: number
          libelle_court: string
          numero: number
        }
        Update: {
          created_at?: string
          criterion_id?: number
          description?: string | null
          id?: number
          libelle_court?: string
          numero?: number
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_indicators_criterion_id_fkey"
            columns: ["criterion_id"]
            isOneToOne: false
            referencedRelation: "qualiopi_criteria"
            referencedColumns: ["id"]
          },
        ]
      }
      qualiopi_pending_requests: {
        Row: {
          certifier: string | null
          created_at: string
          created_by: string | null
          dossier_id: string | null
          due_date: string | null
          followup_status: Database["public"]["Enums"]["qualiopi_followup_status"]
          id: string
          observation: string | null
          organism_name: string
          priority: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          certifier?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          due_date?: string | null
          followup_status?: Database["public"]["Enums"]["qualiopi_followup_status"]
          id?: string
          observation?: string | null
          organism_name: string
          priority?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          certifier?: string | null
          created_at?: string
          created_by?: string | null
          dossier_id?: string | null
          due_date?: string | null
          followup_status?: Database["public"]["Enums"]["qualiopi_followup_status"]
          id?: string
          observation?: string | null
          organism_name?: string
          priority?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_pending_requests_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      qualiopi_request_documents: {
        Row: {
          antivirus_status: string
          created_at: string
          file_size: number | null
          filename: string
          id: string
          mime_type: string | null
          request_id: string
          sha256: string | null
          storage_path: string
          uploaded_by: string
          version: number
        }
        ComputedFields: never
        Insert: {
          antivirus_status?: string
          created_at?: string
          file_size?: number | null
          filename: string
          id?: string
          mime_type?: string | null
          request_id: string
          sha256?: string | null
          storage_path: string
          uploaded_by: string
          version?: number
        }
        Update: {
          antivirus_status?: string
          created_at?: string
          file_size?: number | null
          filename?: string
          id?: string
          mime_type?: string | null
          request_id?: string
          sha256?: string | null
          storage_path?: string
          uploaded_by?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_request_documents_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "qualiopi_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      qualiopi_request_events: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: string | null
          created_at: string
          id: string
          meta: Json | null
          request_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          request_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          id?: string
          meta?: Json | null
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_request_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "qualiopi_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      qualiopi_requests: {
        Row: {
          created_at: string
          dossier_id: string
          due_date: string | null
          id: string
          indicator_id: number
          last_reminder_at: string | null
          message: string | null
          refus_motif: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          statut: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dossier_id: string
          due_date?: string | null
          id?: string
          indicator_id: number
          last_reminder_at?: string | null
          message?: string | null
          refus_motif?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          statut?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dossier_id?: string
          due_date?: string | null
          id?: string
          indicator_id?: number
          last_reminder_at?: string | null
          message?: string | null
          refus_motif?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          statut?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualiopi_requests_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qualiopi_requests_indicator_id_fkey"
            columns: ["indicator_id"]
            isOneToOne: false
            referencedRelation: "qualiopi_indicators"
            referencedColumns: ["id"]
          },
        ]
      }
      rapports_quotidiens: {
        Row: {
          alertes_securite_24h: number
          avancement_moyen: number
          created_at: string
          date_rapport: string
          details: NonNullable<Json>
          dossiers_actifs: number
          dossiers_en_attente_client: number
          dossiers_nouveaux: number
          dossiers_termines: number
          id: string
          messages_24h: number
          repartition_pole: NonNullable<Json>
          repartition_statut: NonNullable<Json>
          taches_en_retard: number
          taches_terminees_24h: number
        }
        ComputedFields: never
        Insert: {
          alertes_securite_24h?: number
          avancement_moyen?: number
          created_at?: string
          date_rapport: string
          details?: NonNullable<Json>
          dossiers_actifs?: number
          dossiers_en_attente_client?: number
          dossiers_nouveaux?: number
          dossiers_termines?: number
          id?: string
          messages_24h?: number
          repartition_pole?: NonNullable<Json>
          repartition_statut?: NonNullable<Json>
          taches_en_retard?: number
          taches_terminees_24h?: number
        }
        Update: {
          alertes_securite_24h?: number
          avancement_moyen?: number
          created_at?: string
          date_rapport?: string
          details?: NonNullable<Json>
          dossiers_actifs?: number
          dossiers_en_attente_client?: number
          dossiers_nouveaux?: number
          dossiers_termines?: number
          id?: string
          messages_24h?: number
          repartition_pole?: NonNullable<Json>
          repartition_statut?: NonNullable<Json>
          taches_en_retard?: number
          taches_terminees_24h?: number
        }
        Relationships: []
      }
      rdv_reminders_sent: {
        Row: {
          kind: string
          rdv_id: string
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          rdv_id: string
          sent_at?: string
        }
        Update: {
          kind?: string
          rdv_id?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rdv_reminders_sent_rdv_id_fkey"
            columns: ["rdv_id"]
            isOneToOne: false
            referencedRelation: "rendez_vous"
            referencedColumns: ["id"]
          },
        ]
      }
      rendez_vous: {
        Row: {
          client_id: string | null
          created_at: string
          dossier_id: string | null
          ends_at: string
          guest_email: string | null
          guest_nom: string | null
          guest_prenom: string | null
          guest_telephone: string | null
          id: string
          notes: string | null
          payment_url: string | null
          rdv_type: string | null
          starts_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          dossier_id?: string | null
          ends_at: string
          guest_email?: string | null
          guest_nom?: string | null
          guest_prenom?: string | null
          guest_telephone?: string | null
          id?: string
          notes?: string | null
          payment_url?: string | null
          rdv_type?: string | null
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          dossier_id?: string | null
          ends_at?: string
          guest_email?: string | null
          guest_nom?: string | null
          guest_prenom?: string | null
          guest_telephone?: string | null
          id?: string
          notes?: string | null
          payment_url?: string | null
          rdv_type?: string | null
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rendez_vous_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      security_settings: {
        Row: {
          blocked_keywords: string[]
          business_hours_end: string
          business_hours_only: boolean
          business_hours_start: string
          filter_keywords: boolean
          id: number
          mask_emails: boolean
          mask_phones: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_keywords?: string[]
          business_hours_end?: string
          business_hours_only?: boolean
          business_hours_start?: string
          filter_keywords?: boolean
          id?: number
          mask_emails?: boolean
          mask_phones?: boolean
          updated_at?: string
        }
        Update: {
          blocked_keywords?: string[]
          business_hours_end?: string
          business_hours_only?: boolean
          business_hours_start?: string
          filter_keywords?: boolean
          id?: number
          mask_emails?: boolean
          mask_phones?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      slack_canaux: {
        Row: {
          client_id: string | null
          collecte_cursor: string | null
          collecte_erreur: string | null
          collecte_last_at: string | null
          collecte_messages: number
          collecte_selection: boolean
          collecte_terminee: boolean
          created_at: string
          description: string | null
          dossier_id: string | null
          id: string
          is_archived: boolean
          membres_count: number
          messages_count: number
          nom: string
          rapprochement_valide: boolean
          slack_channel_id: string
          slack_created_at: string | null
          sujet: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          collecte_cursor?: string | null
          collecte_erreur?: string | null
          collecte_last_at?: string | null
          collecte_messages?: number
          collecte_selection?: boolean
          collecte_terminee?: boolean
          created_at?: string
          description?: string | null
          dossier_id?: string | null
          id?: string
          is_archived?: boolean
          membres_count?: number
          messages_count?: number
          nom: string
          rapprochement_valide?: boolean
          slack_channel_id: string
          slack_created_at?: string | null
          sujet?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          collecte_cursor?: string | null
          collecte_erreur?: string | null
          collecte_last_at?: string | null
          collecte_messages?: number
          collecte_selection?: boolean
          collecte_terminee?: boolean
          created_at?: string
          description?: string | null
          dossier_id?: string | null
          id?: string
          is_archived?: boolean
          membres_count?: number
          messages_count?: number
          nom?: string
          rapprochement_valide?: boolean
          slack_channel_id?: string
          slack_created_at?: string | null
          sujet?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "slack_canaux_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slack_canaux_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      slack_fichiers: {
        Row: {
          canal_id: string | null
          created_at: string
          downloaded_at: string | null
          erreur: string | null
          id: string
          message_ts: string | null
          mimetype: string | null
          nom: string | null
          slack_file_id: string
          storage_path: string | null
          taille: number
          url_private: string | null
        }
        ComputedFields: never
        Insert: {
          canal_id?: string | null
          created_at?: string
          downloaded_at?: string | null
          erreur?: string | null
          id?: string
          message_ts?: string | null
          mimetype?: string | null
          nom?: string | null
          slack_file_id: string
          storage_path?: string | null
          taille?: number
          url_private?: string | null
        }
        Update: {
          canal_id?: string | null
          created_at?: string
          downloaded_at?: string | null
          erreur?: string | null
          id?: string
          message_ts?: string | null
          mimetype?: string | null
          nom?: string | null
          slack_file_id?: string
          storage_path?: string | null
          taille?: number
          url_private?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "slack_fichiers_canal_id_fkey"
            columns: ["canal_id"]
            isOneToOne: false
            referencedRelation: "slack_canaux"
            referencedColumns: ["id"]
          },
        ]
      }
      slack_imports: {
        Row: {
          archive_nom: string
          canaux_count: number
          created_at: string
          created_by: string | null
          date_max: string | null
          date_min: string | null
          fichiers_count: number
          fichiers_taille: number
          fichiers_traites: NonNullable<Json>
          id: string
          membres_count: number
          messages_count: number
          mode: string
          statut: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archive_nom: string
          canaux_count?: number
          created_at?: string
          created_by?: string | null
          date_max?: string | null
          date_min?: string | null
          fichiers_count?: number
          fichiers_taille?: number
          fichiers_traites?: NonNullable<Json>
          id?: string
          membres_count?: number
          messages_count?: number
          mode?: string
          statut?: string
          updated_at?: string
        }
        Update: {
          archive_nom?: string
          canaux_count?: number
          created_at?: string
          created_by?: string | null
          date_max?: string | null
          date_min?: string | null
          fichiers_count?: number
          fichiers_taille?: number
          fichiers_traites?: NonNullable<Json>
          id?: string
          membres_count?: number
          messages_count?: number
          mode?: string
          statut?: string
          updated_at?: string
        }
        Relationships: []
      }
      slack_membres: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_bot: boolean
          nom: string | null
          slack_user_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_bot?: boolean
          nom?: string | null
          slack_user_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_bot?: boolean
          nom?: string | null
          slack_user_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      slack_messages: {
        Row: {
          auteur: string | null
          canal_id: string
          created_at: string
          files: NonNullable<Json>
          id: string
          posted_at: string | null
          reactions: NonNullable<Json>
          recherche: unknown
          slack_channel_id: string
          slack_user_id: string | null
          texte: string | null
          thread_ts: string | null
          ts: string
        }
        ComputedFields: never
        Insert: {
          auteur?: string | null
          canal_id: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          posted_at?: string | null
          reactions?: NonNullable<Json>
          recherche?: never
          slack_channel_id: string
          slack_user_id?: string | null
          texte?: string | null
          thread_ts?: string | null
          ts: string
        }
        Update: {
          auteur?: string | null
          canal_id?: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          posted_at?: string | null
          reactions?: NonNullable<Json>
          recherche?: never
          slack_channel_id?: string
          slack_user_id?: string | null
          texte?: string | null
          thread_ts?: string | null
          ts?: string
        }
        Relationships: [
          {
            foreignKeyName: "slack_messages_canal_id_fkey"
            columns: ["canal_id"]
            isOneToOne: false
            referencedRelation: "slack_canaux"
            referencedColumns: ["id"]
          },
        ]
      }
      suivi_extensions_nda_uai: {
        Row: {
          centre: string
          created_at: string
          created_by: string | null
          date_demande_nda: string | null
          date_demande_uai: string | null
          extension_nda: string | null
          extension_uai: string | null
          id: string
          observations: string | null
          statut_global: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          centre: string
          created_at?: string
          created_by?: string | null
          date_demande_nda?: string | null
          date_demande_uai?: string | null
          extension_nda?: string | null
          extension_uai?: string | null
          id?: string
          observations?: string | null
          statut_global?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          centre?: string
          created_at?: string
          created_by?: string | null
          date_demande_nda?: string | null
          date_demande_uai?: string | null
          extension_nda?: string | null
          extension_uai?: string | null
          id?: string
          observations?: string | null
          statut_global?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      supervision_alerts: {
        Row: {
          alert_key: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          alert_key: string
          created_at?: string
          id?: string
        }
        Update: {
          alert_key?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      supervision_emails: {
        Row: {
          created_at: string
          error: string | null
          id: string
          recipient: string
          status: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          recipient: string
          status?: string
          type: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          recipient?: string
          status?: string
          type?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tache_templates: {
        Row: {
          actif: boolean
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          cote_client: boolean
          created_at: string
          depends_on_ordre: number | null
          description: string | null
          id: string
          jours_echeance: number | null
          ordre: number
          titre: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          categorie: Database["public"]["Enums"]["dossier_categorie"]
          cote_client?: boolean
          created_at?: string
          depends_on_ordre?: number | null
          description?: string | null
          id?: string
          jours_echeance?: number | null
          ordre: number
          titre: string
          updated_at?: string
        }
        Update: {
          actif?: boolean
          categorie?: Database["public"]["Enums"]["dossier_categorie"]
          cote_client?: boolean
          created_at?: string
          depends_on_ordre?: number | null
          description?: string | null
          id?: string
          jours_echeance?: number | null
          ordre?: number
          titre?: string
          updated_at?: string
        }
        Relationships: []
      }
      taches: {
        Row: {
          assigne_id: string | null
          completed_at: string | null
          cote_client: boolean
          created_at: string
          date_echeance: string | null
          depends_on_id: string | null
          description: string | null
          dossier_id: string
          id: string
          ordre: number
          statut: Database["public"]["Enums"]["tache_statut"]
          titre: string
          updated_at: string
          verrouillee: boolean
        }
        ComputedFields: never
        Insert: {
          assigne_id?: string | null
          completed_at?: string | null
          cote_client?: boolean
          created_at?: string
          date_echeance?: string | null
          depends_on_id?: string | null
          description?: string | null
          dossier_id: string
          id?: string
          ordre?: number
          statut?: Database["public"]["Enums"]["tache_statut"]
          titre: string
          updated_at?: string
          verrouillee?: boolean
        }
        Update: {
          assigne_id?: string | null
          completed_at?: string | null
          cote_client?: boolean
          created_at?: string
          date_echeance?: string | null
          depends_on_id?: string | null
          description?: string | null
          dossier_id?: string
          id?: string
          ordre?: number
          statut?: Database["public"]["Enums"]["tache_statut"]
          titre?: string
          updated_at?: string
          verrouillee?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "taches_depends_on_id_fkey"
            columns: ["depends_on_id"]
            isOneToOne: false
            referencedRelation: "taches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "taches_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          city: string | null
          country: string | null
          country_code: string | null
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          ip: string | null
          last_seen_at: string
          latitude: number | null
          longitude: number | null
          region: string | null
          started_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          ip?: string | null
          last_seen_at?: string
          latitude?: number | null
          longitude?: number | null
          region?: string | null
          started_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          country?: string | null
          country_code?: string | null
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          ip?: string | null
          last_seen_at?: string
          latitude?: number | null
          longitude?: number | null
          region?: string | null
          started_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      izisuivis_notification_task_health: {
        Row: {
          auto_task_duplicate_dossiers: number | null
          dossiers_missing_organisme_nom: number | null
          dossiers_total: number | null
          dossiers_without_auto_task: number | null
          push_subscriptions_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_message_threads: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_id: string
          last_created_at: string
          last_from_agence: boolean
          last_id: string
          last_sender_id: string
          seen_read_at: string
          seen_read_by: string
          total_count: number
          unread_count: number
        }[]
      }
      agency_task_default_due: {
        Args: { _from?: string; _task_type: string }
        Returns: string
      }
      anonymize_user_account: { Args: { _user_id: string }; Returns: undefined }
      archive_client: {
        Args: { _reason?: string; _user_id: string }
        Returns: undefined
      }
      backfill_missing_auto_dossier_tasks: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      can_internal_contact: {
        Args: { _a: string; _b: string }
        Returns: boolean
      }
      can_post_internal_conv: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      can_view_agency_task: {
        Args: { _task_id: string; _user: string }
        Returns: boolean
      }
      can_view_internal_conv: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      client_in_scope: {
        Args: { _client: string; _staff: string }
        Returns: boolean
      }
      close_stale_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_auto_task_for_dossier: {
        Args: { _dossier_id: string }
        Returns: string
      }
      cron_jobs_health: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          jobname: string
          last_message: string
          last_start: string
          last_status: string
          recent_failures: number
          schedule: string
        }[]
      }
      disable_team_member: {
        Args: { _reason?: string; _user_id: string }
        Returns: undefined
      }
      dossier_in_scope: {
        Args: { _dossier: string; _user: string }
        Returns: boolean
      }
      dossier_title_from_of:
        | {
            Args: { _categorie: string; _organisme_nom: string }
            Returns: string
          }
        | {
            Args: {
              _categorie: string
              _juridique_type: string
              _organisme_nom: string
            }
            Returns: string
          }
      email_template_enabled: {
        Args: { _template_name: string }
        Returns: boolean
      }
      enable_team_member: { Args: { _user_id: string }; Returns: undefined }
      generer_rapport_direction: { Args: { _date?: string }; Returns: string }
      generer_rapport_quotidien: { Args: { _date?: string }; Returns: string }
      get_admin_email: { Args: Record<PropertyKey, never>; Returns: string }
      get_last_activity: { Args: { _user_id: string }; Returns: string }
      get_presence: {
        Args: { _ids: string[] }
        Returns: {
          last_seen_at: string
          online: boolean
          user_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_agency_member: { Args: { _user: string }; Returns: boolean }
      is_assigned_as: {
        Args: { _dossier: string; _role: string; _user: string }
        Returns: boolean
      }
      is_assigned_to_dossier: {
        Args: { _dossier: string; _user: string }
        Returns: boolean
      }
      is_conversation_member: {
        Args: { _conv_id: string; _user_id: string }
        Returns: boolean
      }
      is_conversation_owner: {
        Args: { _conv_id: string; _user_id: string }
        Returns: boolean
      }
      is_internal_member: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      is_internal_owner: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      is_pole_member: {
        Args: { _pole_id: string; _user_id: string }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      izi_admin_user_id: { Args: Record<PropertyKey, never>; Returns: string }
      list_expired_ephemeral: {
        Args: { _limit?: number }
        Returns: {
          attachment_path: string
          id: string
          source: string
        }[]
      }
      log_document_download: {
        Args: { _document_id: string }
        Returns: undefined
      }
      log_event: {
        Args: {
          _action: string
          _entity_id: string
          _entity_type: string
          _metadata: Json
          _severity: string
        }
        Returns: undefined
      }
      notify_team_document_reminder: {
        Args: { _document_id: string; _reminder_type?: string }
        Returns: number
      }
      notify_team_dossier_reminder: {
        Args: { _dossier_id: string; _reminder_type?: string }
        Returns: number
      }
      pc_admin_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      pc_can_read: {
        Args: { _dossier: string; _user: string }
        Returns: boolean
      }
      pc_can_write: {
        Args: { _dossier: string; _user: string }
        Returns: boolean
      }
      pc_has_access: { Args: { _user: string }; Returns: boolean }
      pc_is_admin: { Args: { _user: string }; Returns: boolean }
      pc_log: {
        Args: {
          _action: string
          _details: Json
          _dossier: string
          _etape: string
        }
        Returns: undefined
      }
      pc_notify: {
        Args: {
          _dossier: string
          _message: string
          _titre: string
          _type: string
          _user: string
        }
        Returns: undefined
      }
      pc_path_dossier: { Args: { _name: string }; Returns: string }
      pc_recommencer_etape: {
        Args: { _echeance: string; _etape: string }
        Returns: string
      }
      person_label: { Args: { _user: string }; Returns: string }
      qualiopi_dossier_participant: {
        Args: { _dossier: string; _user: string }
        Returns: boolean
      }
      qualiopi_dossier_recipients: {
        Args: { _dossier: string }
        Returns: {
          user_id: string
        }[]
      }
      qualiopi_flip_passed_audits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      qualiopi_link_for: {
        Args: { _dossier: string; _user: string }
        Returns: string
      }
      qualiopi_notify_all: {
        Args: {
          _dossier: string
          _except: string
          _message: string
          _titre: string
          _type: Database["public"]["Enums"]["notification_type"]
        }
        Returns: undefined
      }
      rgpd_purge_old_logs: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sanitize_message_content: {
        Args: { _content: string }
        Returns: {
          flagged: boolean
          reasons: string[]
          sanitized: string
        }[]
      }
      save_push_subscription: {
        Args: {
          _auth: string
          _endpoint: string
          _p256dh: string
          _user_agent?: string
        }
        Returns: undefined
      }
      send_rdv_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      session_end: { Args: { _session_id: string }; Returns: undefined }
      session_heartbeat: { Args: { _session_id: string }; Returns: undefined }
      session_start:
        | { Args: { _user_agent?: string }; Returns: string }
        | {
            Args: {
              _city?: string
              _country?: string
              _country_code?: string
              _ip?: string
              _latitude?: number
              _longitude?: number
              _region?: string
              _user_agent?: string
            }
            Returns: string
          }
      shares_conversation: {
        Args: { _a: string; _b: string }
        Returns: boolean
      }
      staff_can_view_client: {
        Args: { _client_id: string; _staff_id: string }
        Returns: boolean
      }
      team_notification_recipients_for_client: {
        Args: { _client_id: string; _exclude_user_id?: string }
        Returns: {
          user_id: string
        }[]
      }
      team_notification_recipients_for_pole: {
        Args: { _exclude_user_id?: string; _pole_id: string }
        Returns: {
          user_id: string
        }[]
      }
      test_push_notification_for_pole: {
        Args: { _pole_id: string }
        Returns: {
          notification_id: string
          push_subscriptions_count: number
          user_id: string
        }[]
      }
      test_push_notification_for_user: {
        Args: { _user_id: string }
        Returns: {
          notification_id: string
          push_subscriptions_count: number
          user_id: string
        }[]
      }
      unarchive_client: { Args: { _user_id: string }; Returns: undefined }
    }
    Enums: {
      agency_task_priority: "basse" | "normale" | "haute" | "urgente"
      agency_task_status:
        | "a_faire"
        | "en_cours"
        | "bloquee"
        | "terminee"
        | "en_attente"
      app_role:
        | "client"
        | "admin"
        | "direction"
        | "manager"
        | "consultant"
        | "auditeur"
        | "certificateur"
      dossier_categorie:
        | "qualiopi"
        | "bpf"
        | "nda"
        | "cfa"
        | "vae"
        | "edof"
        | "contrats"
        | "documents_administratifs"
        | "autres"
        | "juridique"
        | "rncp_rs"
      dossier_statut:
        | "en_attente"
        | "documents_manquants"
        | "en_cours_etude"
        | "en_cours_traitement"
        | "a_completer"
        | "valide"
        | "refuse"
        | "termine"
        | "planification"
        | "audit_realise"
      notification_type:
        | "message"
        | "document_depose"
        | "document_valide"
        | "document_refuse"
        | "document_demande"
        | "statut_change"
        | "commentaire"
        | "compte_active"
        | "email_verifie"
        | "rappel"
        | "action_requise"
        | "rdv"
        | "alerte_securite"
        | "internal_message"
        | "agency_task"
        | "internal_mention"
        | "tache_attente"
        | "qualiopi_message"
        | "qualiopi_demande"
        | "qualiopi_document"
        | "qualiopi_validation"
        | "qualiopi_refus"
        | "qualiopi_echeance"
        | "qualiopi_retard"
        | "rapport_quotidien"
        | "pc_etape"
        | "pc_refus"
        | "pc_echeance"
        | "pc_retard"
        | "pc_document"
        | "pc_rappel"
      pole_role: "manager" | "consultant" | "auditeur" | "certificateur"
      qualiopi_event_status:
        | "planifie"
        | "en_attente"
        | "realise"
        | "annule"
        | "certificat_a_recuperer"
        | "certificat_recu"
      qualiopi_followup_status:
        | "attente_contrat"
        | "attente_paiement"
        | "attente_facture"
        | "attente_docs"
        | "attente_retour_certificateur"
        | "recuperation_certificat"
        | "autre"
      tache_statut:
        | "a_faire"
        | "en_cours"
        | "en_attente_client"
        | "bloque"
        | "termine"
        | "annule"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      agency_task_priority: ["basse", "normale", "haute", "urgente"],
      agency_task_status: [
        "a_faire",
        "en_cours",
        "bloquee",
        "terminee",
        "en_attente",
      ],
      app_role: [
        "client",
        "admin",
        "direction",
        "manager",
        "consultant",
        "auditeur",
        "certificateur",
      ],
      dossier_categorie: [
        "qualiopi",
        "bpf",
        "nda",
        "cfa",
        "vae",
        "edof",
        "contrats",
        "documents_administratifs",
        "autres",
        "juridique",
        "rncp_rs",
      ],
      dossier_statut: [
        "en_attente",
        "documents_manquants",
        "en_cours_etude",
        "en_cours_traitement",
        "a_completer",
        "valide",
        "refuse",
        "termine",
        "planification",
        "audit_realise",
      ],
      notification_type: [
        "message",
        "document_depose",
        "document_valide",
        "document_refuse",
        "document_demande",
        "statut_change",
        "commentaire",
        "compte_active",
        "email_verifie",
        "rappel",
        "action_requise",
        "rdv",
        "alerte_securite",
        "internal_message",
        "agency_task",
        "internal_mention",
        "tache_attente",
        "qualiopi_message",
        "qualiopi_demande",
        "qualiopi_document",
        "qualiopi_validation",
        "qualiopi_refus",
        "qualiopi_echeance",
        "qualiopi_retard",
        "rapport_quotidien",
        "pc_etape",
        "pc_refus",
        "pc_echeance",
        "pc_retard",
        "pc_document",
        "pc_rappel",
      ],
      pole_role: ["manager", "consultant", "auditeur", "certificateur"],
      qualiopi_event_status: [
        "planifie",
        "en_attente",
        "realise",
        "annule",
        "certificat_a_recuperer",
        "certificat_recu",
      ],
      qualiopi_followup_status: [
        "attente_contrat",
        "attente_paiement",
        "attente_facture",
        "attente_docs",
        "attente_retour_certificateur",
        "recuperation_certificat",
        "autre",
      ],
      tache_statut: [
        "a_faire",
        "en_cours",
        "en_attente_client",
        "bloque",
        "termine",
        "annule",
      ],
    },
  },
} as const
