import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken();
        int n = (int) st.nval;
        int[] seen = new int[n];
        Arrays.fill(seen, -1);
        seen[0] = 0;
        long s = 0;
        for (int i = 1; i <= n; i++) {
            st.nextToken();
            s = (s + (long) st.nval) % n;
            if (seen[(int) s] != -1) {
                System.out.println((seen[(int) s] + 1) + " " + i);
                return;
            }
            seen[(int) s] = i;
        }
    }
}
