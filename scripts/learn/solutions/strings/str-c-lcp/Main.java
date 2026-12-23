import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer st = new StringTokenizer(in.readLine());
        String p = st.nextToken();
        for (int k = 1; k < n; k++) {
            String w = st.nextToken();
            int i = 0;
            while (i < p.length() && i < w.length() && p.charAt(i) == w.charAt(i)) i++;
            p = p.substring(0, i);
        }
        System.out.println(p.isEmpty() ? "-" : p);
    }
}
