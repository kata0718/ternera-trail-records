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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      administrador: {
        Row: {
          id_usuario: string
          nivel_acceso: number
        }
        ComputedFields: never
        Insert: {
          id_usuario: string
          nivel_acceso: number
        }
        Update: {
          id_usuario?: string
          nivel_acceso?: number
        }
        Relationships: [
          {
            foreignKeyName: "administrador_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: true
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas: {
        Row: {
          descripcion_rango: string | null
          estado: string
          fecha_deteccion: string
          fecha_reconocimiento: string | null
          id: string
          id_corral: number
          id_medicion: number
          mensaje: string
          recomendacion: string | null
          reconocida_por: string | null
          severidad: string
          unidad: string
          valor: number
          variable: string
        }
        ComputedFields: never
        Insert: {
          descripcion_rango?: string | null
          estado?: string
          fecha_deteccion?: string
          fecha_reconocimiento?: string | null
          id?: string
          id_corral: number
          id_medicion: number
          mensaje: string
          recomendacion?: string | null
          reconocida_por?: string | null
          severidad: string
          unidad: string
          valor: number
          variable: string
        }
        Update: {
          descripcion_rango?: string | null
          estado?: string
          fecha_deteccion?: string
          fecha_reconocimiento?: string | null
          id?: string
          id_corral?: number
          id_medicion?: number
          mensaje?: string
          recomendacion?: string | null
          reconocida_por?: string | null
          severidad?: string
          unidad?: string
          valor?: number
          variable?: string
        }
        Relationships: [
          {
            foreignKeyName: "alertas_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertas_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "alertas_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "alertas_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "alertas_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "alertas_id_medicion_fkey"
            columns: ["id_medicion"]
            isOneToOne: true
            referencedRelation: "medicion"
            referencedColumns: ["id_medicion"]
          },
          {
            foreignKeyName: "alertas_id_medicion_fkey"
            columns: ["id_medicion"]
            isOneToOne: true
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_medicion"]
          },
          {
            foreignKeyName: "alertas_id_medicion_fkey"
            columns: ["id_medicion"]
            isOneToOne: true
            referencedRelation: "v_mediciones_recientes"
            referencedColumns: ["id_medicion"]
          },
          {
            foreignKeyName: "alertas_reconocida_por_fkey"
            columns: ["reconocida_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      corrales: {
        Row: {
          activo: boolean
          capacidad: number
          es_individual: boolean
          fecha_actualizacion: string
          humedad_ideal: number | null
          humedad_max: number | null
          humedad_min: number | null
          id: number
          id_encargado: string | null
          nombre: string
          peso_max_kg: number | null
          peso_min_kg: number | null
          ph_ideal: number | null
          ph_max: number | null
          ph_min: number | null
          rango_humedad: number | null
          rango_ph: number | null
          rango_temperatura: number
          temperatura_ideal: number
          ubicacion: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          capacidad: number
          es_individual?: boolean
          fecha_actualizacion?: string
          humedad_ideal?: number | null
          humedad_max?: number | null
          humedad_min?: number | null
          id?: never
          id_encargado?: string | null
          nombre: string
          peso_max_kg?: number | null
          peso_min_kg?: number | null
          ph_ideal?: number | null
          ph_max?: number | null
          ph_min?: number | null
          rango_humedad?: number | null
          rango_ph?: number | null
          rango_temperatura: number
          temperatura_ideal: number
          ubicacion?: string | null
        }
        Update: {
          activo?: boolean
          capacidad?: number
          es_individual?: boolean
          fecha_actualizacion?: string
          humedad_ideal?: number | null
          humedad_max?: number | null
          humedad_min?: number | null
          id?: never
          id_encargado?: string | null
          nombre?: string
          peso_max_kg?: number | null
          peso_min_kg?: number | null
          ph_ideal?: number | null
          ph_max?: number | null
          ph_min?: number | null
          rango_humedad?: number | null
          rango_ph?: number | null
          rango_temperatura?: number
          temperatura_ideal?: number
          ubicacion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "corrales_id_encargado_fkey"
            columns: ["id_encargado"]
            isOneToOne: false
            referencedRelation: "encargado"
            referencedColumns: ["id_usuario"]
          },
        ]
      }
      dispositivo: {
        Row: {
          activo: boolean
          fecha_creacion: string
          id_corral: number
          id_dispositivo: number
          nombre: string
          token_hash: string
          ultima_conexion: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          fecha_creacion?: string
          id_corral: number
          id_dispositivo?: number
          nombre: string
          token_hash: string
          ultima_conexion?: string | null
        }
        Update: {
          activo?: boolean
          fecha_creacion?: string
          id_corral?: number
          id_dispositivo?: number
          nombre?: string
          token_hash?: string
          ultima_conexion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dispositivo_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispositivo_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "dispositivo_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "dispositivo_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "dispositivo_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
        ]
      }
      encargado: {
        Row: {
          cargo: string
          id_usuario: string
        }
        ComputedFields: never
        Insert: {
          cargo: string
          id_usuario: string
        }
        Update: {
          cargo?: string
          id_usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "encargado_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: true
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      estado_alerta: {
        Row: {
          id_estado_alerta: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          id_estado_alerta?: number
          nombre: string
        }
        Update: {
          id_estado_alerta?: number
          nombre?: string
        }
        Relationships: []
      }
      estado_medicion: {
        Row: {
          id_estado: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          id_estado?: number
          nombre: string
        }
        Update: {
          id_estado?: number
          nombre?: string
        }
        Relationships: []
      }
      estado_sistema: {
        Row: {
          configuracion_inicial_usada: boolean
          id: number
        }
        ComputedFields: never
        Insert: {
          configuracion_inicial_usada?: boolean
          id: number
        }
        Update: {
          configuracion_inicial_usada?: boolean
          id?: number
        }
        Relationships: []
      }
      medicion: {
        Row: {
          fecha_hora: string
          id_estado: number
          id_medicion: number
          id_parametro: number
          valor: number
        }
        ComputedFields: never
        Insert: {
          fecha_hora?: string
          id_estado: number
          id_medicion?: number
          id_parametro: number
          valor: number
        }
        Update: {
          fecha_hora?: string
          id_estado?: number
          id_medicion?: number
          id_parametro?: number
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "medicion_id_estado_fkey"
            columns: ["id_estado"]
            isOneToOne: false
            referencedRelation: "estado_medicion"
            referencedColumns: ["id_estado"]
          },
          {
            foreignKeyName: "medicion_id_parametro_fkey"
            columns: ["id_parametro"]
            isOneToOne: false
            referencedRelation: "parametro"
            referencedColumns: ["id_parametro"]
          },
        ]
      }
      migraciones_esquema: {
        Row: {
          fecha_aplicacion: string
          version: string
        }
        ComputedFields: never
        Insert: {
          fecha_aplicacion?: string
          version: string
        }
        Update: {
          fecha_aplicacion?: string
          version?: string
        }
        Relationships: []
      }
      parametro: {
        Row: {
          id_corral: number
          id_parametro: number
          id_tipo_medicion: number
          valor_maximo: number
          valor_minimo: number
        }
        ComputedFields: never
        Insert: {
          id_corral: number
          id_parametro?: number
          id_tipo_medicion: number
          valor_maximo: number
          valor_minimo: number
        }
        Update: {
          id_corral?: number
          id_parametro?: number
          id_tipo_medicion?: number
          valor_maximo?: number
          valor_minimo?: number
        }
        Relationships: [
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_tipo_medicion_fkey"
            columns: ["id_tipo_medicion"]
            isOneToOne: false
            referencedRelation: "tipo_medicion"
            referencedColumns: ["id_tipo_medicion"]
          },
        ]
      }
      registro_actividad: {
        Row: {
          accion: string
          entidad_afectada: string | null
          fecha_hora: string
          id_registro: number
          id_usuario: string
        }
        ComputedFields: never
        Insert: {
          accion: string
          entidad_afectada?: string | null
          fecha_hora?: string
          id_registro?: number
          id_usuario: string
        }
        Update: {
          accion?: string
          entidad_afectada?: string | null
          fecha_hora?: string
          id_registro?: number
          id_usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "registro_actividad_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      sesiones: {
        Row: {
          fecha_creacion: string
          fecha_expiracion: string
          hash_token: string
          id: string
          id_usuario: string
        }
        ComputedFields: never
        Insert: {
          fecha_creacion?: string
          fecha_expiracion: string
          hash_token: string
          id?: string
          id_usuario: string
        }
        Update: {
          fecha_creacion?: string
          fecha_expiracion?: string
          hash_token?: string
          id?: string
          id_usuario?: string
        }
        Relationships: [
          {
            foreignKeyName: "sesiones_id_usuario_fkey"
            columns: ["id_usuario"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          },
        ]
      }
      terneros: {
        Row: {
          activo: boolean
          caravana: string
          fecha_actualizacion: string
          fecha_registro: string
          id: string
          id_corral_actual: number | null
          peso_kg: number | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          caravana: string
          fecha_actualizacion?: string
          fecha_registro?: string
          id?: string
          id_corral_actual?: number | null
          peso_kg?: number | null
        }
        Update: {
          activo?: boolean
          caravana?: string
          fecha_actualizacion?: string
          fecha_registro?: string
          id?: string
          id_corral_actual?: number | null
          peso_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "terneros_id_corral_actual_fkey"
            columns: ["id_corral_actual"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "terneros_id_corral_actual_fkey"
            columns: ["id_corral_actual"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "terneros_id_corral_actual_fkey"
            columns: ["id_corral_actual"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "terneros_id_corral_actual_fkey"
            columns: ["id_corral_actual"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "terneros_id_corral_actual_fkey"
            columns: ["id_corral_actual"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
        ]
      }
      tipo_medicion: {
        Row: {
          id_tipo_medicion: number
          nombre: string
          unidad_medida: string
        }
        ComputedFields: never
        Insert: {
          id_tipo_medicion?: number
          nombre: string
          unidad_medida: string
        }
        Update: {
          id_tipo_medicion?: number
          nombre?: string
          unidad_medida?: string
        }
        Relationships: []
      }
      traslados_corral: {
        Row: {
          fecha_traslado: string
          id: string
          id_corral_destino: number
          id_corral_origen: number | null
          id_ternero: string
          nota: string | null
          peso_kg: number | null
        }
        ComputedFields: never
        Insert: {
          fecha_traslado?: string
          id?: string
          id_corral_destino: number
          id_corral_origen?: number | null
          id_ternero: string
          nota?: string | null
          peso_kg?: number | null
        }
        Update: {
          fecha_traslado?: string
          id?: string
          id_corral_destino?: number
          id_corral_origen?: number | null
          id_ternero?: string
          nota?: string | null
          peso_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "traslados_corral_id_corral_destino_fkey"
            columns: ["id_corral_destino"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_destino_fkey"
            columns: ["id_corral_destino"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_destino_fkey"
            columns: ["id_corral_destino"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_destino_fkey"
            columns: ["id_corral_destino"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_destino_fkey"
            columns: ["id_corral_destino"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_origen_fkey"
            columns: ["id_corral_origen"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_origen_fkey"
            columns: ["id_corral_origen"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_origen_fkey"
            columns: ["id_corral_origen"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_origen_fkey"
            columns: ["id_corral_origen"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_corral_origen_fkey"
            columns: ["id_corral_origen"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "traslados_corral_id_ternero_fkey"
            columns: ["id_ternero"]
            isOneToOne: false
            referencedRelation: "terneros"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios: {
        Row: {
          auth_id: string | null
          bloqueado_hasta: string | null
          correo: string
          estado: string
          fecha_creacion: string
          hash_contrasena: string
          id: string
          intentos_fallidos: number
          nombre: string
          rol: string
          ultimo_acceso: string | null
        }
        ComputedFields: never
        Insert: {
          auth_id?: string | null
          bloqueado_hasta?: string | null
          correo: string
          estado?: string
          fecha_creacion?: string
          hash_contrasena: string
          id?: string
          intentos_fallidos?: number
          nombre: string
          rol: string
          ultimo_acceso?: string | null
        }
        Update: {
          auth_id?: string | null
          bloqueado_hasta?: string | null
          correo?: string
          estado?: string
          fecha_creacion?: string
          hash_contrasena?: string
          id?: string
          intentos_fallidos?: number
          nombre?: string
          rol?: string
          ultimo_acceso?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      v_alertas: {
        Row: {
          corral: string | null
          estado: string | null
          fecha_deteccion: string | null
          fecha_reconocimiento: string | null
          id: string | null
          mensaje: string | null
          reconocida_por: string | null
          severidad: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_alertas_activas: {
        Row: {
          corral: string | null
          descripcion_rango: string | null
          estado: string | null
          fecha_deteccion: string | null
          id: string | null
          severidad: string | null
          unidad: string | null
          valor: number | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_alertas_por_hora: {
        Row: {
          cantidad: number | null
          hora: string | null
          severidad: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_alertas_resumen: {
        Row: {
          corral: string | null
          estado: string | null
          id_corral: number | null
          severidad: string | null
          total: number | null
          ultima_alerta: string | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_catalogo_corrales: {
        Row: {
          corral: string | null
          estado_general: string | null
          humedad: number | null
          ph_agua: number | null
          temperatura: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_corrales_sin_datos: {
        Row: {
          corral: string | null
          ultima_medicion: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_mediciones_detalle: {
        Row: {
          corral: string | null
          estado: string | null
          fecha_hora: string | null
          id_corral: number | null
          id_medicion: number | null
          tipo: string | null
          unidad_medida: string | null
          valor: number | null
          valor_maximo: number | null
          valor_minimo: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_mediciones_recientes: {
        Row: {
          corral: string | null
          estado: string | null
          fecha_hora: string | null
          id_corral: number | null
          id_medicion: number | null
          valor: number | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "corrales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_alertas_resumen"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_mediciones_detalle"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_promedio_hora_corral"
            referencedColumns: ["id_corral"]
          },
          {
            foreignKeyName: "parametro_id_corral_fkey"
            columns: ["id_corral"]
            isOneToOne: false
            referencedRelation: "v_ultima_lectura"
            referencedColumns: ["id_corral"]
          },
        ]
      }
      v_promedio_hora_corral: {
        Row: {
          corral: string | null
          hora: string | null
          id_corral: number | null
          maximo: number | null
          minimo: number | null
          n_mediciones: number | null
          promedio: number | null
          tipo: string | null
          unidad_medida: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_promedio_minuto: {
        Row: {
          estado: string | null
          minuto: string | null
          promedio: number | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_resumen_dia: {
        Row: {
          maximo: number | null
          minimo: number | null
          promedio: number | null
          unidad_medida: string | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ultima_lectura: {
        Row: {
          corral: string | null
          estado: string | null
          fecha_hora: string | null
          id_corral: number | null
          unidad_medida: string | null
          valor: number | null
          variable: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      clasificar_valor: {
        Args: { p_id_parametro: number; p_valor: number }
        Returns: string
      }
      generar_mediciones: { Args: Record<PropertyKey, never>; Returns: number }
      generar_recomendacion: {
        Args: {
          p_ideal: number
          p_severidad: string
          p_valor: number
          p_variable: string
        }
        Returns: string
      }
      limites_parametro: {
        Args: { p_id: number }
        Returns: {
          corral_id: number
          corral_nombre: string
          ideal: number
          rango: number
          tipo_nombre: string
          unidad: string
        }[]
      }
      rol_actual: { Args: Record<PropertyKey, never>; Returns: string }
      simulador_automatico: { Args: { p_activo: boolean }; Returns: boolean }
      simulador_estado: { Args: Record<PropertyKey, never>; Returns: boolean }
      simular_alerta_roja: { Args: Record<PropertyKey, never>; Returns: string }
      simular_medicion: {
        Args: { p_corral: string; p_valor: number; p_variable: string }
        Returns: string
      }
      simular_mediciones: { Args: Record<PropertyKey, never>; Returns: number }
      simular_ronda: { Args: { p_anomalias?: number }; Returns: string }
      usuario_actual_id: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
