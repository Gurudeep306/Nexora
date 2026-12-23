import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(t[0]), k = Integer.parseInt(t[1]), p = 2;
        String[] vals = new String[n + 2];
        int ptr = 1;
        StringBuilder sb = new StringBuilder();
        while (k-- > 0) {
            int id = Integer.parseInt(t[p++]);
            vals[id] = t[p++];
            int start = sb.length();
            while (ptr <= n && vals[ptr] != null) {          // release the run that is ready
                if (sb.length() > start) sb.append(' ');
                sb.append(vals[ptr++]);
            }
            if (sb.length() == start) sb.append('-');
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
