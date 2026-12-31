package com.lumbrera.app;

import java.util.ArrayList;
import java.util.List;

/**
 * Parte el texto en trozos para sintetizar sin agotar la memoria.
 * Corta solo al final de una oración; dentro de la oración deja que la voz haga sus propias pausas.
 * Si una oración es muy larga, corta en la coma o el punto y coma más cercano al final.
 */
final class Frases {
    static final int MAX = 115;
    static final int MIN = 45;

    static List<String> cortar(String texto) {
        List<String> out = new ArrayList<String>();
        String[] ws = texto.trim().split("\\s+");
        StringBuilder b = new StringBuilder();
        int soft = -1; // posición (en b) justo después de la última coma, punto y coma o dos puntos
        for (String w : ws) {
            if (b.length() > 0 && b.length() + 1 + w.length() > MAX) {
                if (soft >= MIN) {
                    out.add(b.substring(0, soft).trim());
                    String resto = b.substring(soft).trim();
                    b.setLength(0);
                    b.append(resto);
                } else {
                    out.add(b.toString());
                    b.setLength(0);
                }
                soft = -1;
            }
            if (b.length() > 0) b.append(' ');
            b.append(w);
            char fin = w.charAt(w.length() - 1);
            if (fin == ',' || fin == ';' || fin == ':') soft = b.length();
            if ((fin == '.' || fin == '!' || fin == '?') && b.length() >= MIN) {
                out.add(b.toString());
                b.setLength(0);
                soft = -1;
            }
        }
        if (b.length() > 0) out.add(b.toString());
        return out;
    }
}
