import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<String, Integer> cnt = new HashMap<>(2 * q);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String name = br.readLine().trim();
            int c = cnt.getOrDefault(name, 0);
            sb.append(c).append('\n');
            cnt.put(name, c + 1);
        }
        System.out.print(sb);
    }
}
