import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer st = new StringTokenizer(in.readLine());
        Set<String> keys = new HashSet<>();
        for (int i = 0; i < n; i++) {
            char[] w = st.nextToken().toCharArray();
            Arrays.sort(w);
            keys.add(new String(w));
        }
        System.out.println(keys.size());
    }
}
