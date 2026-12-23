import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        String[] w = new String[n];
        for (int i = 0; i < n; i++) w[i] = st.nextToken();
        Arrays.sort(w, (x, y) -> (y + x).compareTo(x + y));
        StringBuilder sb = new StringBuilder();
        for (String s : w) sb.append(s);
        System.out.println(sb.charAt(0) == '0' ? "0" : sb.toString());
    }
}
